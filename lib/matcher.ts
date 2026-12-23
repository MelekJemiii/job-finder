import { IJobPlain, IJobWithScore } from '@/types/job';
import { IUserPublic } from '@/types/user';
import { MATCH_THRESHOLD } from '@/utils/constants';

/** What each part is worth. They add up to 100, so MATCH_THRESHOLD can be reached. */
export const WEIGHTS = { skills: 70, experience: 15, location: 15 } as const;

const LEVELS = ['Junior', 'Mid', 'Senior'];

const normalize = (value: string) => value.trim().toLowerCase();

function experienceCompatible(userLevel: string, jobLevel: string): boolean {
  return jobLevel === 'Any' || LEVELS.indexOf(userLevel) >= LEVELS.indexOf(jobLevel);
}

function locationCompatible(preferred: string, location: string): boolean {
  const job = normalize(location);
  if (/\b(remote|worldwide|anywhere)\b/.test(job)) return true;
  return preferred.trim() !== '' && job.includes(normalize(preferred));
}

export function matchJobs(user: IUserPublic, jobs: IJobPlain[]): IJobWithScore[] {
  const userSkills = new Set(user.skills.map(normalize));

  return jobs
    .map((job) => {
      const required = [...new Map(job.requiredSkills.map((s) => [normalize(s), s])).entries()];
      const matchedSkills = required.filter(([key]) => userSkills.has(key)).map(([, label]) => label);

      // Share of the job's required skills that the user has.
      let score = required.length ? (matchedSkills.length / required.length) * WEIGHTS.skills : 0;
      if (experienceCompatible(user.experienceLevel, job.experienceLevel)) score += WEIGHTS.experience;
      if (locationCompatible(user.preferredLocation, job.location)) score += WEIGHTS.location;

      const matchScore = Math.round(score);
      return { job, matchScore, matchedSkills, isHighMatch: matchScore >= MATCH_THRESHOLD };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
