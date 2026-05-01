import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const method = req.method;

  const isPublic =
    pathname.startsWith('/api/auth') ||
    pathname === '/' ||
    pathname.startsWith('/(auth)') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon');

  if (isPublic) return NextResponse.next();

  const isApiJobsRead = pathname.startsWith('/api/jobs') && method === 'GET';
  if (isApiJobsRead) return NextResponse.next();

  const token = req.cookies.get('auth_token')?.value;
  const user = token ? verifyToken(token) : null;

  if (!user) {
    if (pathname.startsWith('/api')) {
      return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};