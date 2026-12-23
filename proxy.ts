import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

/** Sends visitors to the sign-in page. Each page and route checks the session again itself. */
export function proxy(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  if (token && verifyToken(token)) return NextResponse.next();
  return NextResponse.redirect(new URL('/login', req.url));
}

export const config = { matcher: ['/jobs/:path*', '/trips/:path*', '/passport/:path*', '/check/:path*', '/admin/:path*'] };
