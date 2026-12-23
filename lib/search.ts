import type { Job, Match } from '@/types';

export interface Filters {
  text: string;
  place: string;
  level: string;
}

const has = (value: string, words: string) => value.toLowerCase().includes(words.trim().toLowerCase());

export const filterMatches = (matches: Match[], { text, place, level }: Filters): Match[] =>
  matches.filter(({ job }) => has(`${job.title} ${job.company} ${job.requiredSkills.join(' ')}`, text) && has(job.location, place) && (!level || job.experienceLevel === level));

/** What the model reads for one ad. It only takes in about 200 words, so the start matters most. */
export const summaryOf = (job: Job) => `${job.title}. ${job.description.slice(0, 700)}`;

/** The lines of a resume that say something, for the model. */
export const resumeLines = (resume: string): string[] =>
  resume
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l.split(/\s+/).length >= 4)
    .slice(0, 40);

/** Puts the jobs closest in meaning first: each job counts its three closest texts. Vectors are normalised. */
export function sortByMeaning(matches: Match[], jobVectors: number[][], wishVectors: number[][]): Match[] {
  const closeness = jobVectors.map((job) => {
    const best = wishVectors.map((wish) => wish.reduce((sum, x, i) => sum + x * job[i], 0)).sort((a, b) => b - a).slice(0, 3);
    return best.reduce((a, b) => a + b, 0) / Math.max(best.length, 1);
  });
  return matches.map((m, i) => ({ m, c: closeness[i] })).sort((a, b) => b.c - a.c).map(({ m }) => m);
}
