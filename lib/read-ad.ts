import { htmlToText } from './remotive';

export interface ReadAd {
  title: string;
  company: string;
  location: string;
  description: string;
}

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null;
const string = (v: unknown): string => (typeof v === 'string' ? htmlToText(v) : isObject(v) ? string(v.name) : '');

function findPosting(value: unknown, depth = 0): Json | null {
  if (depth > 6) return null;
  if (Array.isArray(value)) return value.map((v) => findPosting(v, depth + 1)).find(Boolean) ?? null;
  if (!isObject(value)) return null;
  if ([value['@type']].flat().includes('JobPosting')) return value;
  return findPosting(value['@graph'], depth + 1);
}

const meta = (html: string, name: string) => {
  const tag = new RegExp(`<meta[^<>]{1,300}(?:property|name)=["']${name}["'][^<>]*>`, 'i').exec(html)?.[0];
  return htmlToText(/content=(?:"([^"]*)"|'([^']*)')/i.exec(tag ?? '')?.slice(1).find((v) => v !== undefined) ?? '');
};

/** What stands in the data scripts of a page. Reads the page once from start to end, whatever is written in it. */
function dataBlocks(html: string): string[] {
  const blocks: string[] = [];
  const open = /<script[^<>]{1,300}?ld\+json["'][^<>]*>/gi;
  while (blocks.length < 20) {
    const tag = open.exec(html);
    const end = tag ? html.indexOf('</script', open.lastIndex) : -1;
    if (end < 0) break;
    blocks.push(html.slice(open.lastIndex, end));
    open.lastIndex = end;
  }
  return blocks;
}

/** Most job sites describe an ad in "JobPosting" data for search engines. The page title is the fallback. */
export function readAd(html: string): ReadAd | null {
  for (const json of dataBlocks(html)) {
    let posting: Json | null = null;
    try {
      posting = findPosting(JSON.parse(json));
    } catch {
      continue; // some sites write broken JSON
    }
    if (!posting) continue;
    const place = [posting.jobLocation].flat()[0];
    const address = isObject(place) && isObject(place.address) ? place.address : {};
    const where = [address.streetAddress, address.addressLocality, address.addressCountry].map(string).filter(Boolean).join(', ');
    return {
      title: string(posting.title).slice(0, 120),
      company: string(posting.hiringOrganization).slice(0, 120),
      location: (posting.jobLocationType === 'TELECOMMUTE' ? ['Remote', where].filter(Boolean).join(', ') : where).slice(0, 120),
      description: string(posting.description).slice(0, 10_000),
    };
  }
  const title = meta(html, 'og:title') || htmlToText(/<title[^<>]*>([^<]{0,400})/i.exec(html)?.[1] ?? '');
  return title ? { title: title.slice(0, 120), company: meta(html, 'og:site_name').slice(0, 120), location: '', description: meta(html, 'og:description').slice(0, 10_000) } : null;
}
