import { NextRequest } from 'next/server';
import { z } from 'zod';
import { judgeAnswer, readResume, writeLetter, writeQuestions } from '@/lib/assistant';
import { findCard, findProfile } from '@/lib/data';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { hasAi } from '@/lib/llm';
import { plainFeedback, plainLetter, plainQuestions } from '@/lib/prepare';
import { rateLimit } from '@/lib/rateLimit';

export const maxDuration = 60;

const card = z.string();
const schema = z.discriminatedUnion('task', [
  z.object({ task: z.literal('resume'), resume: z.string().trim().min(80, 'Paste your whole resume.').max(20_000) }),
  z.object({ task: z.enum(['letter', 'questions']), card }),
  z.object({ task: z.literal('feedback'), card, question: z.string().min(5).max(500), answer: z.string().trim().min(10, 'Say a little more first.').max(4000) }),
]);

/** Every task also works without AI: the answer then comes from rules, and `ai` is false. */
export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const input = await readBody(req, schema);
    if (!(await rateLimit(`assistant:${userId}`, 60, 60 * 60_000)).allowed) throw new HttpError(429, 'You have reached the limit for this hour.');
    if (input.task === 'resume') return { result: await readResume(input.resume) };

    const [person, ad] = await Promise.all([findProfile(userId), findCard(userId, input.card)]);
    if (!person || !ad) throw new HttpError(404, 'This job is no longer in your trips.');
    // Without a resume there are no facts for the AI to use.
    const ai = hasAi() && person.resume.length >= 80;
    switch (input.task) {
      case 'letter': {
        const result = ai ? await writeLetter(person, ad) : null;
        return { result: result ?? plainLetter(person, ad), ai: Boolean(result) };
      }
      case 'questions': {
        const result = ai ? await writeQuestions(person, ad) : null;
        return { result: result ?? plainQuestions(person, ad), ai: Boolean(result) };
      }
      case 'feedback': {
        const plain = plainFeedback(input.answer);
        // With only a few words to judge, a model praises what is not there.
        const result = ai && plain.ok ? await judgeAnswer(person, ad, input.question, input.answer) : null;
        return { result: result ?? plain, ai: Boolean(result) };
      }
    }
  });
