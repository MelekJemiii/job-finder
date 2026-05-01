import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    if (payload.role !== 'admin') return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });

    await connectDB();
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return NextResponse.json({ data: users, error: null, message: 'OK' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}