import { NextRequest } from 'next/server';
import { startSession } from '@/lib/auth';
import { handle, HttpError, readBody } from '@/lib/http';
import { hashPassword, refusal } from '@/lib/passwords';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import { registerSchema } from '@/lib/validations';
import User from '@/models/User';

export const POST = (req: NextRequest) =>
  handle(async () => {
    if (!(await rateLimit(`register:${getClientIP(req)}`, 5, 10 * 60_000)).allowed) throw new HttpError(429, 'Too many attempts. Wait 10 minutes.');
    const { password, ...data } = await readBody(req, registerSchema);
    const email = data.email.toLowerCase();
    const weak = await refusal(password, email, data.name);
    if (weak) throw new HttpError(400, weak);
    if (await User.exists({ email })) throw new HttpError(409, 'This e-mail already has an account. Sign in instead.');
    return startSession(await User.create({ ...data, email, password: await hashPassword(password) }));
  });
