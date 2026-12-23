import { timingSafeEqual } from 'node:crypto';
import { NextRequest } from 'next/server';
import { openJobs } from '@/lib/data';
import { handle, HttpError } from '@/lib/http';
import { sendTopMatches } from '@/lib/mailer';
import { matchJobs } from '@/lib/matcher';
import User from '@/models/User';

export const maxDuration = 60;

function allowed(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET ?? '';
  const given = Buffer.from(req.headers.get('authorization') ?? '');
  const wanted = Buffer.from(`Bearer ${secret}`);
  return secret.length >= 16 && given.length === wanted.length && timingSafeEqual(given, wanted);
}

/** Called once a day by a scheduler. Each person gets only the ads that are new since their last e-mail. */
export const GET = (req: NextRequest) =>
  handle(async () => {
    if (!allowed(req)) throw new HttpError(401, 'Not allowed.');
    if (!process.env.SMTP_HOST) throw new HttpError(503, 'E-mail is not set up on this server.');
    const jobs = await openJobs();
    let sent = 0;
    for await (const user of User.find({ alerts: true }).cursor()) {
      const since = user.alertedAt?.getTime() ?? Date.now() - 24 * 60 * 60_000;
      const top = matchJobs(user, jobs.filter((j) => Date.parse(j.createdAt) > since)).filter((m) => m.top).slice(0, 15);
      if (!top.length) continue;
      try {
        await sendTopMatches(user.email, user.name, top);
        user.alertedAt = new Date();
        await user.save();
        sent++;
      } catch (error) {
        console.error('Alert not sent:', error); // one bad address must not stop the others
      }
    }
    return { sent };
  });
