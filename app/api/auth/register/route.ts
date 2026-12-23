import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { hashPassword, signToken } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';
import { getClientIP, rateLimit } from '@/lib/rateLimit';
import User from '@/models/User';

export async function POST(req: NextRequest) {
  const { allowed } = rateLimit(`register:${getClientIP(req)}`, 5, 60_000);
  if (!allowed) {
    return NextResponse.json({ data: null, error: 'Too many attempts. Please wait a minute.', message: 'Rate limited' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ data: null, error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('. '), message: 'Validation failed' }, { status: 400 });
    }

    await connectDB();
    const existing = await User.findOne({ email: parsed.data.email });
    if (existing) {
      return NextResponse.json({ data: null, error: 'Email already registered', message: 'Conflict' }, { status: 409 });
    }

    const hashed = await hashPassword(parsed.data.password);
    const user = await User.create({ ...parsed.data, password: hashed });
    const token = signToken({ userId: user._id.toString(), email: user.email, role: user.role });

    const response = NextResponse.json(
      { data: { _id: user._id, name: user.name, email: user.email, role: user.role }, error: null, message: 'Registered successfully' },
      { status: 201 }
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
