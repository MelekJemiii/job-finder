import type { Job, Match, Profile } from '@/types';
import { LEVELS } from '@/types';
import { isRemote } from './places';
import { closeTo, findSkills } from './skills';
import { showTrip, trip } from './travel';

/** What each part is worth. They add up to 100. */
export const WEIGHTS = { skills: 70, level: 15, place: 15 } as const;
export const TOP_MATCH = 70;

const names = new Map<string, string>();
/** One name per skill, whatever the spelling: "react.js", "ReactJS" and "React" are the same. */
function nameOf(skill: string): string {
  let name = names.get(skill);
  if (name === undefined) {
    if (names.size > 5000) names.clear();
    // A skill typed as "excel" or "go" still counts, although an ad must write "Excel".
    name = findSkills(skill)[0] ?? findSkills(skill[0]?.toUpperCase() + skill.slice(1))[0] ?? findSkills(skill.toUpperCase())[0] ?? skill.trim();
    names.set(skill, name);
  }
  return name;
}
const key = (skill: string) => nameOf(skill).toLowerCase();

export type Wishes = Pick<Profile, 'skills' | 'experienceLevel' | 'preferredLocation'> & Partial<Pick<Profile, 'point' | 'maxTrip'>>;

export interface SkillMatch {
  have: string[];
  /** Asked for, not known, but close to a skill that the person has. */
  near: { skill: string; by: string }[];
  missing: string[];
}

export function matchSkills(mine: string[], wanted: string[]): SkillMatch {
  const known = new Set(mine.map(key));
  const result: SkillMatch = { have: [], near: [], missing: [] };
  for (const [k, skill] of new Map(wanted.map((s) => [key(s), s]))) {
    const by = known.has(k) ? undefined : closeTo(nameOf(skill), mine.map(nameOf));
    if (known.has(k)) result.have.push(skill);
    else if (by) result.near.push({ skill, by });
    else result.missing.push(skill);
  }
  return result;
}

export function matchJob(person: Wishes, job: Job): Match {
  const { have, near, missing } = matchSkills(person.skills, job.requiredSkills);
  const total = have.length + near.length + missing.length;

  const levelOk = job.experienceLevel === 'Any' || LEVELS.indexOf(person.experienceLevel) >= LEVELS.indexOf(job.experienceLevel);
  const place = person.preferredLocation.trim().toLowerCase();
  const remote = isRemote(job.location);
  const time = !remote && person.point && job.point ? trip(person.point, job.point) : null;
  // A trip that is short enough counts, whatever the name of the town.
  const shortTrip = time !== null && time <= (person.maxTrip || 45);
  const placeOk = remote || shortTrip || (time === null && place !== '' && job.location.toLowerCase().includes(place));

  const skills = total ? ((have.length + near.length / 2) / total) * WEIGHTS.skills : 0;
  const score = Math.round(skills + (levelOk ? WEIGHTS.level : 0) + (placeOk ? WEIGHTS.place : 0));
  return { job, score, have, near, missing, levelOk, placeOk, remote, trip: time, top: score >= TOP_MATCH };
}

export const matchJobs = (person: Wishes, jobs: Job[]): Match[] => jobs.map((job) => matchJob(person, job)).sort((a, b) => b.score - a.score);

/** What the board says about a job, in two or three words. */
export function statusOf(match: Match): string {
  const { have, near, missing } = match;
  if (match.top) return 'Boarding';
  if (!have.length && !near.length && !missing.length) return 'No skills listed';
  if (missing.length) return `${missing.length} ${missing.length === 1 ? 'skill' : 'skills'} short`;
  if (near.length) return `${near.length} to brush up`;
  return match.levelOk ? 'Too far' : 'Too senior';
}

export const tripWord = (m: Match): string => (m.remote ? 'None' : m.trip === null ? 'Unknown' : showTrip(m.trip));
