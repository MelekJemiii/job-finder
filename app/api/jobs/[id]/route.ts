import { NextRequest, NextResponse } from 'next/server';
import { isValidObjectId } from 'mongoose';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { jobUpdateSchema } from '@/lib/validations';
import Job from '@/models/Job';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    const job = isValidObjectId(id) ? await Job.findById(id) : null;
    if (!job) return NextResponse.json({ data: null, error: 'Not found', message: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: job, error: null, message: 'OK' });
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
    if (payload.role !== 'admin') return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });
    const body = await req.json();
    const parsed = jobUpdateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ data: null, error: parsed.error.message, message: 'Validation failed' }, { status: 400 });
    await connectDB();
    const job = await Job.findByIdAndUpdate(id, parsed.data, { returnDocument: 'after' });
    if (!job) return NextResponse.json({ data: null, error: 'Not found', message: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: job, error: null, message: 'Updated' });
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
    await Job.findByIdAndDelete(id);
    return NextResponse.json({ data: null, error: null, message: 'Deleted' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}
