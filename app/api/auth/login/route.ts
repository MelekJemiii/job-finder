import { NextRequest } from 'next/server';
import { startSession } from '@/lib/auth';
import { handle, HttpError, readBody } from '@/lib/http';
import { checkPassword } from '@/lib/passwords';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import { loginSchema } from '@/lib/validations';
import { DEVICE_COOKIE, knowsDevice } from '@/lib/token';
import User from '@/models/User';

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { password, ...data } = await readBody(req, loginSchema);
    const email = data.email.toLowerCase();
    // A browser that has signed in before has its own limit, so that a stranger who guesses cannot lock the owner out.
    const known = knowsDevice(req.cookies.get(DEVICE_COOKIE)?.value, email);
    // By address and by account: many addresses guessing one password are stopped too.
    const free = (await rateLimit(`login:${getClientIP(req)}`, 20, 10 * 60_000)).allowed && (await rateLimit(`login:${known ? 'known:' : ''}${email}`, 10, 15 * 60_000)).allowed;
    if (!free) throw new HttpError(429, 'Too many attempts. Wait 15 minutes and try again.');
    const user = await User.findOne({ email });
    // The same answer, after the same time, whether or not the account exists.
    if (!(await checkPassword(password, user?.password)) || !user) throw new HttpError(401, 'Wrong e-mail or password.');
    return startSession(user);
  });
