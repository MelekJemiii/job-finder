import { NextRequest } from 'next/server';
import { z } from 'zod';
import { startSession } from '@/lib/auth';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { checkPassword, hashPassword, refusal } from '@/lib/passwords';
import { rateLimit } from '@/lib/rateLimit';
import User from '@/models/User';

/** Changes the password and signs out every other device. */
export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    if (!(await rateLimit(`password:${userId}`, 5, 15 * 60_000)).allowed) throw new HttpError(429, 'Too many attempts. Wait 15 minutes.');
    const { current, next } = await readBody(req, z.object({ current: z.string().max(200), next: z.string().max(200) }));
    const user = await User.findById(userId);
    if (!user || !(await checkPassword(current, user.password))) throw new HttpError(403, 'Your current password is not correct.');
    const weak = await refusal(next, user.email, user.name);
    if (weak) throw new HttpError(400, weak);
    user.password = await hashPassword(next);
    user.session = (user.session ?? 0) + 1;
    await user.save();
    return startSession(user);
  });
