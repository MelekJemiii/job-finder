import type { Point } from '@/types';

export const MODES = { bike: 'By bike', transit: 'By train or bus', car: 'By car' } as const;
export type Mode = keyof typeof MODES;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Distance in a straight line, in kilometres. */
export function distance(a: Point, b: Point): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(h));
}

/** An estimate, not a timetable: real roads are about 30% longer than a straight line. */
export function minutes(a: Point, b: Point, mode: Mode): number {
  const km = distance(a, b) * 1.3;
  const time = {
    bike: (km / 15) * 60,
    transit: km < 40 ? 8 + (km / 20) * 60 : 40 + (km / 110) * 60,
    car: km < 15 ? 5 + (km / 28) * 60 : 20 + (km / 80) * 60,
  }[mode];
  return Math.max(1, Math.round(time));
}

/** The quickest way that does not need a car. */
export const trip = (a: Point, b: Point) => Math.min(minutes(a, b, 'bike'), minutes(a, b, 'transit'));

export const showTrip = (min: number) => (min < 60 ? `${min} min` : min < 180 ? `${Math.floor(min / 60)} h ${String(Math.round(min % 60)).padStart(2, '0')}` : 'Far');

/** When to leave home, with ten minutes to spare. */
export function leaveAt(interviewAt: string, min: number): string {
  const [h, m] = interviewAt.slice(11, 16).split(':').map(Number);
  const start = (((h * 60 + m - min - 10) % 1440) + 1440) % 1440;
  return `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`;
}
