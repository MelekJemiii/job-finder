import { NextRequest, NextResponse } from 'next/server';
import { contentPolicy, fromElsewhere } from '@/lib/headers';
import { SESSION_COOKIE, verifyToken } from '@/lib/token';

const PRIVATE = /^\/(jobs|trips|passport|check|admin)(\/|$)/;

/** Runs before every page and route. Each of them also checks the session itself. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/api/')) {
    return fromElsewhere(req) ? NextResponse.json({ error: 'This request came from another site.' }, { status: 403 }) : NextResponse.next();
  }
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (PRIVATE.test(pathname) && !(token && verifyToken(token))) return NextResponse.redirect(new URL('/login', req.url));

  const policy = contentPolicy(crypto.randomUUID().replaceAll('-', ''));
  const headers = new Headers(req.headers);
  headers.set('Content-Security-Policy', policy); // Next.js reads the number from here for its own scripts
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('Content-Security-Policy', policy);
  return res;
}

export const config = { matcher: ['/((?!_next/static|_next/image|ort/|.*\\.(?:png|webp|svg|ico)$).*)'] };
