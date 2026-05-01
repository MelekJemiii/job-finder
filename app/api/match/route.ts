import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { matchJobs } from '@/lib/matcher';
import { toPlainJobs, toPublicUser } from '@/lib/typeHelpers';
import User from '@/models/User';
import Job from '@/models/Job';

export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const user = await User.findById(payload.userId).select('-password');
    if (!user) return NextResponse.json({ data: null, error: 'User not found', message: 'Not found' }, { status: 404 });

    const jobs = await Job.find({ isActive: true }).lean();
    const jobsPlain = toPlainJobs(jobs);
    const userPublic = toPublicUser(user);
    const results = matchJobs(userPublic, jobsPlain);
    return NextResponse.json({ data: results, error: null, message: 'OK' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}