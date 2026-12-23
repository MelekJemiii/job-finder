import type { Point } from '@/types';

const cache = new Map<string, Point | null>();
export const isRemote = (place: string) => /\b(remote|worldwide|anywhere|télétravail)\b/i.test(place);

/**
 * Finds a place on the map with OpenStreetMap's Nominatim, or another server with the same API.
 * A place that cannot be found is not an error: the job simply has no trip time.
 */
export async function locate(place: string): Promise<Point | null> {
  const key = place.trim().toLowerCase();
  if (key.length < 2 || isRemote(key)) return null;
  if (cache.has(key)) return cache.get(key)!;
  const base = process.env.GEOCODER_URL || 'https://nominatim.openstreetmap.org';
  try {
    const res = await fetch(`${base}/search?format=jsonv2&limit=1&q=${encodeURIComponent(place)}`, {
      headers: { 'User-Agent': `JobFinder/2 (${process.env.EMAIL_FROM || 'https://github.com/MelekJemiii/job-finder'})` },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const [hit] = (await res.json()) as { lat: string; lon: string }[];
    const point = hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
    if (cache.size > 2000) cache.clear();
    cache.set(key, point);
    return point;
  } catch {
    return null; // slow or unreachable: try again another time
  }
}
