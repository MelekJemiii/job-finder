import { lookup } from 'node:dns';
import { request } from 'node:https';
import { BlockList, isIP } from 'node:net';

// A link typed by a visitor must never make the server call itself or its private network.
const blocked = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4]] as const) blocked.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [['::', 127], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]] as const) blocked.addSubnet(net, bits, 'ipv6');

export function isPublic(ip: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  const address = mapped ?? ip;
  const family = isIP(address);
  if (!family || (!mapped && /^::ffff:/i.test(ip))) return false;
  return !blocked.check(address, family === 4 ? 'ipv4' : 'ipv6');
}

const MAX_BYTES = 2_000_000;

/** Downloads a public web page as text. The address is checked at the moment of the connection. */
export async function fetchPage(link: string, hops = 3): Promise<string> {
  const url = new URL(link);
  if (url.protocol !== 'https:' || (url.port && url.port !== '443') || url.username) throw new Error('Only https links');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) && !isPublic(host)) throw new Error('Private address');

  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JobFinder/2)', Accept: 'text/html', 'Accept-Encoding': 'identity' },
        timeout: 10_000,
        lookup: (name, options, callback) =>
          lookup(name, { ...options, all: true }, (error, addresses) => {
            if (error) return callback(error, '', 4);
            const safe = addresses.filter((a) => isPublic(a.address));
            if (safe.length !== addresses.length || !safe.length) return callback(new Error('Private address'), '', 4);
            if (options.all) return (callback as unknown as (e: null, list: typeof safe) => void)(null, safe);
            callback(null, safe[0].address, safe[0].family);
          }),
      },
      (res) => {
        const { statusCode = 0, headers } = res;
        if (statusCode >= 300 && statusCode < 400 && headers.location) {
          res.resume();
          return hops ? resolve(fetchPage(new URL(headers.location, url).href, hops - 1)) : reject(new Error('Too many redirects'));
        }
        if (statusCode !== 200 || !/html/i.test(headers['content-type'] ?? '')) {
          res.resume();
          return reject(new Error(`Answered ${statusCode}`));
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BYTES) req.destroy(new Error('Too large'));
          else chunks.push(chunk);
        });
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        res.on('error', reject);
      }
    );
    req.on('timeout', () => req.destroy(new Error('Too slow')));
    req.on('error', reject);
    req.end();
  });
}
