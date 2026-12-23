import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { profileSchema } from '@/lib/validations';
import User from '@/models/User';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    if (payload.userId !== id && payload.role !== 'admin') {
      return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });
    }
    await connectDB();
    const user = await User.findById(id).select('-password');
    if (!user) return NextResponse.json({ data: null, error: 'Not found', message: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: user, error: null, message: 'OK' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    if (payload.userId !== id && payload.role !== 'admin') {
      return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });
    }
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ data: null, error: parsed.error.message, message: 'Validation failed' }, { status: 400 });
    await connectDB();
    const user = await User.findByIdAndUpdate(id, parsed.data, { returnDocument: 'after' }).select('-password');
    if (!user) return NextResponse.json({ data: null, error: 'Not found', message: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: user, error: null, message: 'Updated' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    if (payload.role !== 'admin') return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });
    await connectDB();
    await User.findByIdAndDelete(id);
    return NextResponse.json({ data: null, error: null, message: 'Deleted' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}
