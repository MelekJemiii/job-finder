import { afterEach, describe, expect, it, vi } from 'vitest';
import { readAd } from '../lib/read-ad';
import { htmlToText } from '../lib/remotive';
import { otherSkills } from '../lib/tagger';
import { seal, unseal } from '@/lib/crypt';
import { fromArbeitnow, sourceOf } from '@/lib/feeds';
import { contentPolicy, fromElsewhere } from '@/lib/headers';
import { journeyOf } from '@/lib/journey';
import { nextSkills } from '@/lib/learn';
import { matchJobs } from '@/lib/matcher';
import { weakness } from '@/lib/passwords';
import type { Job } from '@/types';

afterEach(() => vi.unstubAllEnvs());
const person = { skills: ['React', 'SQL'], experienceLevel: 'Mid' as const, preferredLocation: 'Paris' };
const job = (id: string, requiredSkills: string[]) => ({ _id: id, title: id, requiredSkills, location: 'Paris', experienceLevel: 'Any' }) as Job;

it('names the one skill that opens the most jobs', () => {
  const matches = matchJobs(person, [job('a', ['React', 'Docker', 'Python']), job('b', ['SQL', 'Docker', 'AWS']), job('c', ['Docker', 'Java', 'Go', 'Rust']), job('d', ['React', 'SQL'])]);
  const [first] = nextSkills(person.skills, matches);
  expect(first).toMatchObject({ skill: 'Docker', opens: 2, asked: 3 });
  expect(nextSkills(person.skills, matches).map((l) => l.skill)).not.toContain('Go'); // one skill would not be enough
});

describe('journey', () => {
  const now = Date.parse('2026-12-23');
  const card = (stage: 'saved' | 'applied' | 'interview' | 'offer' | 'rejected', appliedAt: string | null) => ({ stage, appliedAt });
  it('counts every kind of answer', () =>
    expect(journeyOf([card('saved', null), card('applied', '2026-12-20'), card('applied', '2026-11-01'), card('interview', '2026-12-01'), card('offer', '2026-12-01'), card('rejected', '2026-12-01')], now)).toEqual({ sent: 5, answered: 3, interviews: 2, offers: 1, rate: 60, week: 1 }));
  it('gives no percentage from two applications', () => expect(journeyOf([card('applied', '2026-12-20'), card('offer', '2026-12-20')], now).rate).toBeNull());
  it('does not count an ad that was closed before it was sent', () => expect(journeyOf([card('rejected', null)], now).sent).toBe(0));
});

describe('Arbeitnow', () => {
  const item = { slug: 'x', company_name: 'enmit', title: 'Working Student Accounting', description: '<p>You use <b>Excel</b> and SAP</p>', remote: false, url: 'https://www.arbeitnow.com/jobs/x', tags: ['Finance'], location: 'Munich' };
  it('reads a job', () => expect(fromArbeitnow(item)).toMatchObject({ location: 'Munich', experienceLevel: 'Junior', requiredSkills: expect.arrayContaining(['Accounting', 'Excel', 'SAP']), description: 'You use Excel and SAP' }));
  it('drops links that are not https, and names the source', () => {
    expect(fromArbeitnow({ ...item, url: 'javascript:alert(1)' }).url).toBe('');
    expect([sourceOf(item.url), sourceOf('https://evil.test/?https://remotive.com/'), sourceOf('https://remotive.com/x')]).toEqual(['Arbeitnow', undefined, 'Remotive']);
  });
});

describe('protection', () => {
  it('encrypts private texts', () => {
    vi.stubEnv('ENCRYPTION_KEY', 'k'.repeat(40));
    expect(seal('My resume')).not.toContain('resume');
    expect(unseal(seal('My resume'))).toBe('My resume');
  });
  it('refuses requests from other sites', () => expect(fromElsewhere(new Request('https://a.test/api/x', { method: 'POST', headers: { 'sec-fetch-site': 'cross-site' } }))).toBe(true));
  it('refuses the first passwords that attackers try', () => expect(weakness('motdepasse')).toBeTruthy());
  it('only opens the addresses that the site needs', () => expect(contentPolicy('n')).toContain("connect-src 'self' blob: https://huggingface.co https://*.hf.co;"));
});

describe('hostile pages', () => {
  it.each(['<', '<script', '<script type="application/ld+json">', '<meta ', '<li'])('a page full of %j does not keep the server busy', (bit) => {
    const started = performance.now();
    readAd(bit.repeat(1_000_000 / bit.length));
    htmlToText(bit.repeat(1_000_000 / bit.length));
    expect(performance.now() - started).toBeLessThan(3000);
  });
});

describe('names that are not in the list', () => {
  it('finds tools from the way they are written', () => {
    expect(otherSkills('Experience with Keycloak, RabbitMQ and React is a plus.')).toEqual(['Keycloak', 'RabbitMQ']);
    expect(otherSkills('We offer a friendly office in Lyon.')).toEqual([]);
    expect(otherSkills('')).toEqual([]);
  });
});
