import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { jobSchema } from '@/lib/validations';
import Job from '@/models/Job';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const location = searchParams.get('location') || '';
    const experienceLevel = searchParams.get('experienceLevel') || '';

    const filter: Record<string, unknown> = { isActive: true };
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
      { requiredSkills: { $regex: search, $options: 'i' } },
    ];
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (experienceLevel) filter.experienceLevel = experienceLevel;

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ data: jobs, error: null, message: 'OK' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });
    if (payload.role !== 'admin') return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });

    const body = await req.json();
    const parsed = jobSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ data: null, error: parsed.error.message, message: 'Validation failed' }, { status: 400 });

    await connectDB();
    const job = await Job.create({ ...parsed.data, postedBy: payload.userId });
    return NextResponse.json({ data: job, error: null, message: 'Created' }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}