import { NextRequest } from 'next/server';
import { hashPassword, startSession } from '@/lib/auth';
import { handle, HttpError, readBody } from '@/lib/http';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import { registerSchema } from '@/lib/validations';
import User from '@/models/User';

export const POST = (req: NextRequest) =>
  handle(async () => {
    if (!rateLimit(`register:${getClientIP(req)}`, 5, 60_000).allowed) throw new HttpError(429, 'Too many attempts. Wait a minute.');
    const { password, ...data } = await readBody(req, registerSchema);
    const email = data.email.toLowerCase();
    if (await User.exists({ email })) throw new HttpError(409, 'This e-mail already has an account. Sign in instead.');
    return startSession(await User.create({ ...data, email, password: await hashPassword(password) }));
  });
