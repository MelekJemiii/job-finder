import { NextRequest } from 'next/server';
import { z } from 'zod';
import { readResume, writeLetter, writeQuestions } from '@/lib/assistant';
import { findJob, findProfile } from '@/lib/data';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { hasAi } from '@/lib/llm';
import { rateLimit } from '@/lib/rateLimit';

export const maxDuration = 60;

const schema = z.discriminatedUnion('task', [
  z.object({ task: z.literal('resume'), resume: z.string().trim().min(80, 'Paste your whole resume.').max(20_000) }),
  z.object({ task: z.enum(['letter', 'questions']), jobId: z.string() }),
]);

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const input = await readBody(req, schema);
    if (!rateLimit(`assistant:${userId}`, 20, 60 * 60_000).allowed) throw new HttpError(429, 'You have reached the limit for this hour.');
    if (input.task === 'resume') return { result: await readResume(input.resume) }; // works without AI too

    if (!hasAi()) throw new HttpError(503, 'AI is not set up on this server.');
    const [person, job] = await Promise.all([findProfile(userId), findJob(input.jobId)]);
    if (!person || !job) throw new HttpError(404, 'This job no longer exists.');
    if (person.resume.length < 80) throw new HttpError(400, 'Paste your resume in your profile first, so the AI has facts to use.');
    const result = await (input.task === 'letter' ? writeLetter : writeQuestions)(person, job);
    if (!result) throw new HttpError(502, 'The AI did not give a usable answer. Try again in a moment.');
    return { result };
  });
