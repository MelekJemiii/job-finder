import { NextRequest } from 'next/server';
import { comparePassword, startSession } from '@/lib/auth';
import { handle, HttpError, readBody } from '@/lib/http';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import { loginSchema } from '@/lib/validations';
import User from '@/models/User';

export const POST = (req: NextRequest) =>
  handle(async () => {
    if (!rateLimit(`login:${getClientIP(req)}`, 10, 60_000).allowed) throw new HttpError(429, 'Too many attempts. Wait a minute.');
    const { email, password } = await readBody(req, loginSchema);
    const user = await User.findOne({ email: email.toLowerCase() });
    // Same message for both cases, so nobody can find out who has an account.
    if (!user || !(await comparePassword(password, user.password))) throw new HttpError(401, 'Wrong e-mail or password.');
    return startSession(user);
  });
