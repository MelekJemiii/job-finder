import { describe, expect, it } from 'vitest';
import { matchJobs, WEIGHTS } from '@/lib/matcher';
import { MATCH_THRESHOLD } from '@/utils/constants';
import type { IJobPlain } from '@/types/job';
import type { IUserPublic } from '@/types/user';

const user = { skills: ['React', 'TypeScript', 'Node.js'], experienceLevel: 'Mid', preferredLocation: 'Paris' } as IUserPublic;
const job = (over: Partial<IJobPlain>) => ({ title: 'Dev', requiredSkills: ['react', 'typescript'], location: 'Paris', experienceLevel: 'Mid', ...over }) as IJobPlain;
const score = (over: Partial<IJobPlain>) => matchJobs(user, [job(over)])[0];

describe('matchJobs', () => {
  it('gives a perfect job 100, above the alert threshold', () => {
    // Regression: the old maximum was 65 with a threshold of 70, so no alert was ever sent.
    expect(score({})).toMatchObject({ matchScore: 100, isHighMatch: true, matchedSkills: ['react', 'typescript'] });
    expect(WEIGHTS.skills + WEIGHTS.experience + WEIGHTS.location).toBe(100);
    expect(MATCH_THRESHOLD).toBeLessThan(100);
  });

  it('scores the share of required skills', () => {
    expect(score({ requiredSkills: ['React', 'Go', 'Rust', 'Java'] }).matchScore).toBe(48); // 70/4 + 15 + 15
  });

  it('counts a skill listed twice once', () => {
    expect(score({ requiredSkills: ['React', 'react'] }).matchedSkills).toHaveLength(1);
  });

  it('does not reward a job that is too senior', () => {
    expect(score({ experienceLevel: 'Senior' }).matchScore).toBe(85);
    expect(score({ experienceLevel: 'Junior' }).matchScore).toBe(100);
  });

  it('accepts remote jobs and "Paris, France"', () => {
    expect(score({ location: 'Worldwide' }).matchScore).toBe(100);
    expect(score({ location: 'Paris, France' }).matchScore).toBe(100);
    expect(score({ location: 'Berlin' }).matchScore).toBe(85);
  });

  it('never calls a job without listed skills a high match', () => {
    expect(score({ requiredSkills: [] }).isHighMatch).toBe(false);
  });

  it('puts the best job first', () => {
    const jobs = [job({ title: 'C', requiredSkills: ['Go'] }), job({ title: 'A' })];
    expect(matchJobs(user, jobs).map((m) => m.job.title)).toEqual(['A', 'C']);
  });
});
