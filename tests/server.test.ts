import { afterEach, describe, expect, it, vi } from 'vitest';
import { hideInvented, readResume } from '@/lib/assistant';
import { formatSalary } from '@/lib/format';
import { htmlToText, toJob } from '@/lib/remotive';
import { applicationSchema, jobUpdateSchema, registerSchema } from '@/lib/validations';

describe('validation', () => {
  it('an update only changes the fields that were sent', () => expect(jobUpdateSchema.parse({ title: 'New title' })).toEqual({ title: 'New title' }));
  it('refuses links that run code', () => {
    expect(applicationSchema.safeParse({ title: 'Dev', url: 'javascript:alert(1)' }).success).toBe(false);
    expect(applicationSchema.parse({ title: 'Dev', url: 'https://example.com' })).toMatchObject({ stage: 'saved' });
  });
  it('nobody can register as an admin', () => expect(registerSchema.parse({ name: 'Alex', email: 'a@b.co', password: '12345678', role: 'admin' })).not.toHaveProperty('role'));
});

it('does not invent a salary', () => {
  expect(formatSalary({ min: 0, max: 0, currency: 'EUR' })).toBe('Salary not listed');
  expect(formatSalary({ min: 50000, max: 90000, currency: 'EUR' })).toBe('€50,000 to €90,000');
});

describe('Remotive import', () => {
  it('keeps words apart when it removes HTML', () => expect(htmlToText('<p>React &amp; CSS</p><ul><li>One</li><li>Two</li></ul>')).toBe('React & CSS\n- One\n- Two'));
  it('finds skills and level, and keeps the link', () =>
    expect(toJob({ url: 'https://remotive.com/x', title: 'Senior React Developer', company_name: 'Acme', description: '<p>You use Docker</p>', tags: ['api'], candidate_required_location: 'Europe' })).toMatchObject({
      requiredSkills: ['React', 'Docker'],
      experienceLevel: 'Senior',
      location: 'Remote, Europe',
      url: 'https://remotive.com/x',
    }));
});

describe('AI checks', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('hides numbers that are not in the source', () => expect(hideInvented('I cut costs by 40% in 3 months', 'worked 3 months')).toBe('I cut costs by [number]% in 3 months'));
  it('reads a resume without AI', async () => expect(await readResume('I write Python and use Docker')).toEqual({ skills: ['Python', 'Docker'], experienceLevel: null, preferredLocation: '' }));
  it('drops skills and a city that the resume does not contain', async () => {
    vi.stubEnv('AI_API_KEY', 'test');
    const content = JSON.stringify({ skills: ['falconry', 'Rust', 'juggling'], level: 'Senior', city: 'Rome' });
    vi.stubGlobal('fetch', async () => Response.json({ choices: [{ message: { content } }] }));
    expect(await readResume('Ten years of falconry in Sfax')).toEqual({ skills: ['falconry'], experienceLevel: 'Senior', preferredLocation: '' });
    vi.unstubAllEnvs();
  });
});
