import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { locate } from '@/lib/places';
import { checkPassword } from '@/lib/passwords';
import { rateLimit } from '@/lib/rateLimit';
import { profileSchema } from '@/lib/validations';
import Application from '@/models/Application';
import User from '@/models/User';
import { DEVICE_COOKIE, SESSION_COOKIE } from '@/lib/token';

export const PATCH = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const data = await readBody(req, profileSchema);
    const user = await User.findById(userId);
    if (!user) throw new HttpError(401, 'Sign in first.');
    const home = data.preferredLocation;
    if (home !== undefined && (home !== user.preferredLocation || (home && !user.point))) user.set('point', await locate(home));
    user.set(data);
    await user.save();
    return { found: Boolean(user.point) };
  });

/** Deletes the account with its passes and letters. Ads posted by an admin stay on the board. */
export const DELETE = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    if (!(await rateLimit(`delete:${userId}`, 5, 15 * 60_000)).allowed) throw new HttpError(429, 'Too many attempts. Wait 15 minutes.');
    const { password } = await readBody(req, z.object({ password: z.string().min(1, 'Enter your password') }));
    const user = await User.findById(userId);
    if (!user || !(await checkPassword(password, user.password))) throw new HttpError(403, 'This password is not correct.');
    await Application.deleteMany({ userId });
    await user.deleteOne();
    const res = NextResponse.json({});
    for (const name of [SESSION_COOKIE, DEVICE_COOKIE]) res.cookies.set(name, '', { path: '/', maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    return res;
  });
