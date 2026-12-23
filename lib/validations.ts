import { z } from 'zod';
import { LEVELS, STAGES } from '@/types';

const text = (max: number) => z.string().trim().max(max, `At most ${max} characters`);
const skills = z.array(text(40).min(1)).max(60);
/** Only web links: a "javascript:" link would run code when someone clicks it. */
const link = z.union([z.literal(''), z.url({ protocol: /^https?$/, error: 'Start the link with https://' })]);

export const registerSchema = z.object({
  name: text(80).min(2, 'Enter your name'),
  email: z.email('Enter a valid e-mail'),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
});
export const loginSchema = z.object({ email: z.email('Enter a valid e-mail'), password: z.string().min(1, 'Enter your password') });

export const profileSchema = z
  .object({ name: text(80).min(2), skills, experienceLevel: z.enum(LEVELS), preferredLocation: text(120), resume: text(20_000), maxTrip: z.number().int().min(0).max(240), alerts: z.boolean() })
  .partial();

const salary = z
  .object({ min: z.number().min(0), max: z.number().min(0), currency: z.enum(['EUR', 'USD', 'GBP', 'TND']) })
  .refine((s) => s.max === 0 || s.max >= s.min, 'The highest salary is below the lowest');

const jobFields = {
  title: text(120).min(2, 'Enter a title'),
  company: text(120).min(1, 'Enter a company'),
  description: text(10_000).min(10, 'Describe the job'),
  requiredSkills: skills,
  location: text(120).min(1, 'Enter a place'),
  salary,
  experienceLevel: z.enum([...LEVELS, 'Any']),
  isActive: z.boolean(),
  url: link,
};
export const jobSchema = z.object({ ...jobFields, url: link.default('') });
export const jobUpdateSchema = z.object(jobFields).partial(); // no defaults: they would overwrite saved values
export type JobInput = z.infer<typeof jobSchema>;

/** A job from the ads (jobId), or one found elsewhere (title). */
export const applicationSchema = z.union([
  z.object({ jobId: z.string().regex(/^[0-9a-f]{24}$/), stage: z.enum(STAGES).default('saved') }),
  z.object({ title: text(120).min(2, 'Enter a title'), company: text(120).default(''), url: link.default(''), location: text(120).default(''), description: text(10_000).default(''), stage: z.enum(STAGES).default('saved') }),
]);
export const applicationUpdateSchema = z
  .object({
    stage: z.enum(STAGES),
    note: text(2000),
    letter: text(6000),
    location: text(120),
    interviewAt: z.union([z.literal(''), z.iso.datetime({ local: true, offset: false })]),
    answerBy: z.union([z.literal(''), z.iso.date()]),
    passed: z.array(text(500)).max(12),
  })
  .partial();
