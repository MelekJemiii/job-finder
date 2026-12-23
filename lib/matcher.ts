import type { Job, Match, Profile } from '@/types';
import { LEVELS } from '@/types';
import { findSkills } from './skills';

/** What each part is worth. They add up to 100. */
export const WEIGHTS = { skills: 70, level: 15, place: 15 } as const;
export const TOP_MATCH = 70;

/** One key per skill, whatever the spelling: "react.js", "ReactJS" and "React" are the same. */
const key = (skill: string) => (findSkills(skill)[0] ?? skill).trim().toLowerCase();

const isRemote = (place: string) => /\b(remote|worldwide|anywhere)\b/i.test(place);

export type Wishes = Pick<Profile, 'skills' | 'experienceLevel' | 'preferredLocation'>;

export function matchJob(person: Wishes, job: Job): Match {
  const mine = new Set(person.skills.map(key));
  const wanted = [...new Map(job.requiredSkills.map((s) => [key(s), s])).entries()];
  const have = wanted.filter(([k]) => mine.has(k)).map(([, name]) => name);
  const missing = wanted.filter(([k]) => !mine.has(k)).map(([, name]) => name);

  const levelOk = job.experienceLevel === 'Any' || LEVELS.indexOf(person.experienceLevel) >= LEVELS.indexOf(job.experienceLevel);
  const place = person.preferredLocation.trim().toLowerCase();
  const placeOk = isRemote(job.location) || (place !== '' && job.location.toLowerCase().includes(place));

  const skills = wanted.length ? (have.length / wanted.length) * WEIGHTS.skills : 0;
  const score = Math.round(skills + (levelOk ? WEIGHTS.level : 0) + (placeOk ? WEIGHTS.place : 0));
  return { job, score, have, missing, levelOk, placeOk, top: score >= TOP_MATCH };
}

export const matchJobs = (person: Wishes, jobs: Job[]): Match[] => jobs.map((job) => matchJob(person, job)).sort((a, b) => b.score - a.score);
