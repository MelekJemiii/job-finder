import { describe, expect, it } from 'vitest';
import { matchJob, matchJobs, TOP_MATCH, WEIGHTS } from '@/lib/matcher';
import { ALL_SKILLS, findSkills } from '@/lib/skills';
import { filterMatches, resumeLines, sortByMeaning } from '@/lib/search';
import type { Job } from '@/types';

const person = { skills: ['React', 'TypeScript', 'Node.js'], experienceLevel: 'Mid' as const, preferredLocation: 'Paris' };
const job = (over: Partial<Job>) => ({ _id: '1', title: 'Dev', company: 'Acme', requiredSkills: ['react', 'typescript'], location: 'Paris', experienceLevel: 'Mid', ...over }) as Job;
const match = (over: Partial<Job>) => matchJob(person, job(over));

describe('matchJob', () => {
  it('gives a perfect job 100, above the top limit', () => {
    expect(match({})).toMatchObject({ score: 100, top: true, have: ['react', 'typescript'], missing: [] });
    expect(WEIGHTS.skills + WEIGHTS.level + WEIGHTS.place).toBe(100);
    expect(TOP_MATCH).toBeLessThan(100);
  });
  it('scores the share of skills and names the missing ones', () => {
    expect(match({ requiredSkills: ['React', 'Go', 'Rust', 'Java'] })).toMatchObject({ score: 48, missing: ['Go', 'Rust', 'Java'] }); // 70/4 + 15 + 15
  });
  it('knows other spellings and counts a skill once', () => expect(match({ requiredSkills: ['ReactJS', 'react.js', 'NodeJS'] }).have).toHaveLength(2));
  it('counts a close skill for half, and says which one it is close to', () => {
    expect(match({ requiredSkills: ['Vue.js', 'React'] })).toMatchObject({ score: 83, have: ['React'], near: [{ skill: 'Vue.js', by: 'React' }], missing: [] });
  });
  it('works outside software too', () => {
    const cook = { ...person, skills: ['cuisine professionnelle', 'food safety'] };
    expect(matchJob(cook, job({ requiredSkills: ['Cooking', 'HACCP', 'Gestion des stocks'] }))).toMatchObject({ have: ['Cooking', 'HACCP'], missing: ['Gestion des stocks'] });
  });
  it('does not reward a job that is too senior', () => {
    expect(match({ experienceLevel: 'Senior' })).toMatchObject({ score: 85, levelOk: false });
    expect(match({ experienceLevel: 'Junior' }).score).toBe(100);
  });
  it('accepts remote jobs and "Paris, France"', () => {
    expect(match({ location: 'Worldwide' }).placeOk).toBe(true);
    expect(match({ location: 'Paris, France' }).placeOk).toBe(true);
    expect(match({ location: 'Berlin' }).score).toBe(85);
  });
  it('never calls a job without listed skills a top match', () => expect(match({ requiredSkills: [] }).top).toBe(false));
  it('puts the best job first', () => expect(matchJobs(person, [job({ title: 'C', requiredSkills: ['Go'] }), job({ title: 'A' })]).map((m) => m.job.title)).toEqual(['A', 'C']));
});

describe('search', () => {
  const list = matchJobs(person, [job({ title: 'Front-end', location: 'Lyon' }), job({ title: 'C++ developer', requiredSkills: ['C++'] })]);
  it('takes the text literally', () => expect(filterMatches(list, { text: 'c++', place: '', level: '' }).map((m) => m.job.title)).toEqual(['C++ developer']));
  it('filters by place', () => expect(filterMatches(list, { text: '', place: 'lyon', level: '' })).toHaveLength(1));
  it('sorts by the closest vector', () => expect(sortByMeaning(list, [[1, 0], [0, 1]], [[0, 1]])[0]).toBe(list[1]));
  it('keeps the lines that say something', () => expect(resumeLines('Skills\nBuilt a site for museums')).toEqual(['Built a site for museums']));
});

describe('findSkills', () => {
  it.each([
    ['We excel at service and go the extra mile', []],
    ['Excel, Go and Rust', ['Go', 'Rust', 'Excel']],
    ['React Native developer', ['React Native']],
    ['C++, C# et .NET', ['C++', 'C#', '.NET']],
    ['Comptabilité, paie et droit du travail', ['Accounting', 'Payroll', 'Employment law']],
    ['Python/SQL', ['Python', 'SQL']],
  ])('%s', (text, skills) => expect(findSkills(text)).toEqual(skills));
  it('finds every skill by its own name', () => {
    for (const s of ALL_SKILLS) expect(findSkills(s), s).toContain(s);
  });
});
