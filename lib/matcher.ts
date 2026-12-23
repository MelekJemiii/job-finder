import type { Job, Match, Profile } from '@/types';
import { LEVELS } from '@/types';
import { isRemote } from './places';
import { findSkills } from './skills';
import { showTrip, trip } from './travel';

/** What each part is worth. They add up to 100. */
export const WEIGHTS = { skills: 70, level: 15, place: 15 } as const;
export const TOP_MATCH = 70;

/** One key per skill, whatever the spelling: "react.js", "ReactJS" and "React" are the same. */
const key = (skill: string) => (findSkills(skill)[0] ?? skill).trim().toLowerCase();

export type Wishes = Pick<Profile, 'skills' | 'experienceLevel' | 'preferredLocation'> & Partial<Pick<Profile, 'point' | 'maxTrip'>>;

export function matchSkills(mine: string[], wanted: string[]): { have: string[]; missing: string[] } {
  const known = new Set(mine.map(key));
  const list = [...new Map(wanted.map((s) => [key(s), s])).entries()];
  return { have: list.filter(([k]) => known.has(k)).map(([, name]) => name), missing: list.filter(([k]) => !known.has(k)).map(([, name]) => name) };
}

export function matchJob(person: Wishes, job: Job): Match {
  const { have, missing } = matchSkills(person.skills, job.requiredSkills);
  const total = have.length + missing.length;

  const levelOk = job.experienceLevel === 'Any' || LEVELS.indexOf(person.experienceLevel) >= LEVELS.indexOf(job.experienceLevel);
  const place = person.preferredLocation.trim().toLowerCase();
  const remote = isRemote(job.location);
  const time = !remote && person.point && job.point ? trip(person.point, job.point) : null;
  // A trip that is short enough counts, whatever the name of the town.
  const near = time !== null && time <= (person.maxTrip || 45);
  const placeOk = remote || near || (time === null && place !== '' && job.location.toLowerCase().includes(place));

  const skills = total ? (have.length / total) * WEIGHTS.skills : 0;
  const score = Math.round(skills + (levelOk ? WEIGHTS.level : 0) + (placeOk ? WEIGHTS.place : 0));
  return { job, score, have, missing, levelOk, placeOk, remote, trip: time, top: score >= TOP_MATCH };
}

export const matchJobs = (person: Wishes, jobs: Job[]): Match[] => jobs.map((job) => matchJob(person, job)).sort((a, b) => b.score - a.score);

/** What the board says about a job, in two or three words. */
export function statusOf(match: Match): string {
  const { have, missing } = match;
  if (match.top) return 'Boarding';
  if (!have.length && !missing.length) return 'No skills listed';
  if (missing.length) return `${missing.length} ${missing.length === 1 ? 'skill' : 'skills'} short`;
  return match.levelOk ? 'Too far' : 'Too senior';
}

export const tripWord = (m: Match): string => (m.remote ? 'None' : m.trip === null ? 'Unknown' : showTrip(m.trip));
