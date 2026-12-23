import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { matchJobs } from '@/lib/matcher';
import { sendJobAlertEmail } from '@/lib/mailer';
import { rateLimit, releaseRateLimit } from '@/lib/rateLimit';
import { toPlainJobs, toPublicUser } from '@/lib/typeHelpers';
import { EMAIL_RATE_LIMIT_MS } from '@/utils/constants';
import User from '@/models/User';
import Job from '@/models/Job';

export async function POST() {
  try {
    const payload = await getAuthUser();
    if (!payload) return NextResponse.json({ data: null, error: 'Unauthorized', message: 'Unauthorized' }, { status: 401 });

    const limitKey = `alert:${payload.userId}`;
    const { allowed } = rateLimit(limitKey, 1, EMAIL_RATE_LIMIT_MS);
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
      releaseRateLimit(limitKey);
      return NextResponse.json({ data: null, error: null, message: 'No high matches found' });
    }

    try {
      await sendJobAlertEmail(user.email, user.name, highMatches);
    } catch (err) {
      releaseRateLimit(limitKey); // nothing was sent, so today's e-mail is still available
      throw err;
    }
    return NextResponse.json({ data: { sent: highMatches.length }, error: null, message: `Alert sent with ${highMatches.length} matches` });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Server error' }, { status: 500 });
  }
}
