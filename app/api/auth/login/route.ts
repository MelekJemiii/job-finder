import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { comparePassword, signToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  const { allowed } = rateLimit(`login:${getClientIP(req)}`, 10, 60_000);
  if (!allowed) {
    return NextResponse.json({ data: null, error: 'Too many attempts. Please wait a minute.', message: 'Rate limited' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ data: null, error: 'Invalid input', message: 'Validation failed' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email: parsed.data.email });
    if (!user) {
      return NextResponse.json({ data: null, error: 'Invalid credentials', message: 'Unauthorized' }, { status: 401 });
    }

    const valid = await comparePassword(parsed.data.password, user.password);
    if (!valid) {
      return NextResponse.json({ data: null, error: 'Invalid credentials', message: 'Unauthorized' }, { status: 401 });
    }

    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });
    const response = NextResponse.json(
      { data: { _id: user._id, name: user.name, email: user.email, role: user.role }, error: null, message: 'Login successful' }
    );
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}
