import { findProfile, openJobs } from '@/lib/data';
import { handle, HttpError, requireUser } from '@/lib/http';
import { sendTopMatches } from '@/lib/mailer';
import { matchJobs } from '@/lib/matcher';
import { rateLimit, releaseRateLimit } from '@/lib/rateLimit';

/** E-mails the person their top matches, once a day at most. */
export const POST = () =>
  handle(async () => {
    const { userId } = await requireUser();
    if (!process.env.SMTP_HOST) throw new HttpError(503, 'E-mail is not set up on this server.');
    const person = await findProfile(userId);
    if (!person) throw new HttpError(401, 'Sign in first.');
    const top = matchJobs(person, await openJobs()).filter((m) => m.top).slice(0, 15);
    if (!top.length) throw new HttpError(404, 'No top match to send yet. Add more skills to your profile.');

    const limit = `alert:${userId}`;
    if (!rateLimit(limit, 1, 24 * 60 * 60_000).allowed) throw new HttpError(429, 'You already got this e-mail today.');
    try {
      await sendTopMatches(person.email, person.name, top);
    } catch (error) {
      releaseRateLimit(limit); // nothing was sent, so today's e-mail is still available
      throw error;
    }
    return { count: top.length };
  });
