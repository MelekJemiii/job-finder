import { handle, HttpError, requireUser } from '@/lib/http';
import { toJob, type RemotiveJob } from '@/lib/remotive';
import Job from '@/models/Job';

export const maxDuration = 60;

/** Brings in the 50 newest remote tech jobs from Remotive. */
export const POST = () =>
  handle(async () => {
    await requireUser('admin');
    const res = await fetch('https://remotive.com/api/remote-jobs?category=software-dev&limit=50', { signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (!res?.ok) throw new HttpError(502, 'Remotive did not answer. Try again later.');
    const { jobs } = (await res.json()) as { jobs: RemotiveJob[] };
    const items = jobs.slice(0, 50).map(toJob);
    await Promise.all(items.map((job) => Job.updateOne({ title: job.title, company: job.company }, { $set: job }, { upsert: true, runValidators: true })));
    return { count: items.length };
  });
