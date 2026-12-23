import type { Job } from '@/types';

export interface PayRow {
  id: string;
  title: string;
  min: number;
  max: number;
  left: number;
  width: number;
}

/** The other open ads that name a salary in the same currency, the closest jobs first, on one scale. */
export function comparePay(job: Job, all: Job[], count = 5): PayRow[] {
  const paid = (j: Job) => j.salary.max > 0 && j.salary.currency === job.salary.currency;
  if (!paid(job)) return [];
  const shared = (j: Job) => j.requiredSkills.filter((s) => job.requiredSkills.includes(s)).length;
  const others = all.filter((j) => j._id !== job._id && paid(j)).sort((a, b) => shared(b) - shared(a)).slice(0, count - 1);
  if (!others.length) return [];
  const rows = [job, ...others].map((j) => ({ id: j._id, title: j.title, min: j.salary.min || j.salary.max, max: j.salary.max }));
  const low = Math.min(...rows.map((r) => r.min));
  const span = Math.max(...rows.map((r) => r.max)) - low || 1;
  return rows.map((r) => ({ ...r, left: ((r.min - low) / span) * 100, width: Math.max(3, ((r.max - r.min) / span) * 100) })).sort((a, b) => a.max - b.max);
}
