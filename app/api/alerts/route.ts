import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { matchJobs } from '@/lib/matcher';
import { sendJobAlertEmail } from '@/lib/mailer';
import { rateLimit } from '@/lib/rateLimit';
import { toPlainJobs, toPublicUser } from '@/lib/typeHelpers';
import User from '@/models/User';
import Job from '@/models/Job';

export async function POST() {
  try {
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });

    const { allowed } = rateLimit(`alert:${payload.userId}`, 1, 24 * 60 * 60 * 1000);
    if (!allowed) return NextResponse.json({ data: null, error: 'Rate limited', message: 'Max 1 alert email per 24h' }, { status: 429 });

    await connectDB();
    const user = await User.findById(payload.userId).select('-password');
    if (!user) return NextResponse.json({ data: null, error: 'User not found', message: 'Not found' }, { status: 404 });

    const jobs = await Job.find({ isActive: true }).lean();
    const jobsPlain = toPlainJobs(jobs);
    const userPublic = toPublicUser(user);
    const results = matchJobs(userPublic, jobsPlain);
    const highMatches = results.filter((r) => r.isHighMatch);

    if (highMatches.length === 0) {
      return NextResponse.json({ data: null, error: null, message: 'No high matches found' });
    }

    await sendJobAlertEmail(user.email, user.name, highMatches);
    return NextResponse.json({ data: { sent: highMatches.length }, error: null, message: `Alert sent with ${highMatches.length} matches` });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}