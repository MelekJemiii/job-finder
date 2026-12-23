import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import User from '@/models/User';
import { connectDB } from './mongodb';
import { signToken, verifyToken } from './token';

const COOKIE = 'auth_token';
const WEEK = 60 * 60 * 24 * 7;

export interface Session {
  userId: string;
  role: 'user' | 'admin';
}

/** The signed-in person. The session and the role come from the account itself, so that closing or changing them works at once. */
export async function getAuthUser(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  const data = token ? verifyToken(token) : null;
  if (!data) return null;
  await connectDB();
  const user = await User.findById(data.userId).select('session role').lean();
  return user && (user.session ?? 0) === (data.session ?? 0) ? { userId: data.userId, role: user.role } : null;
}

/** Signs the person in with a cookie that scripts on the page cannot read. */
export function startSession(user: { _id: unknown; session?: number; role: 'user' | 'admin' }): NextResponse {
  const response = NextResponse.json({ role: user.role });
  const token = signToken({ userId: String(user._id), session: user.session ?? 0 }, WEEK);
  response.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: WEEK, path: '/' });
  return response;
}
