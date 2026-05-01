import { IJobPlain, IJobWithScore } from '@/types/job';
import { IUserPublic } from '@/types/user';

function experienceCompatible(userLevel: string, jobLevel: string): boolean {
  if (jobLevel === 'Any') return true;
  if (userLevel === 'Senior') return true;
  if (userLevel === 'Mid') return jobLevel === 'Mid' || jobLevel === 'Junior';
  if (userLevel === 'Junior') return jobLevel === 'Junior';
  return false;
}

export function matchJobs(user: IUserPublic, jobs: IJobPlain[]): IJobWithScore[] {
  return jobs
    .map((job) => {
      let score = 0;
      const jobSkillsLower = job.requiredSkills.map((s) => s.toLowerCase());
      const matchedSkills = user.skills.filter((s) =>
        jobSkillsLower.includes(s.toLowerCase())
      );

      const skillPoints = Math.min(matchedSkills.length * 10, 50);
      score += skillPoints;

      if (
        user.preferredLocation &&
        job.location &&
        user.preferredLocation.toLowerCase() === job.location.toLowerCase()
      ) {
        score += 5;
      }

      if (experienceCompatible(user.experienceLevel, job.experienceLevel)) {
        score += 5;
      }

      if (matchedSkills.length >= 3) score += 5;

      const matchScore = Math.min(score, 100);

      return { job, matchScore, matchedSkills, isHighMatch: matchScore >= 70 };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}