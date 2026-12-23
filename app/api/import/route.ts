import { NextRequest } from 'next/server';
import { z } from 'zod';
import { FEEDS } from '@/lib/feeds';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { locate } from '@/lib/places';
import Job from '@/models/Job';

export const maxDuration = 60;
const NEW_PLACES = 25;

/** Brings in up to 50 of the newest jobs from a free feed. */
export const POST = (req: NextRequest) =>
  handle(async () => {
    await requireUser('admin');
    const { feed } = await readBody(req, z.object({ feed: z.enum(['remotive', 'arbeitnow']) }));
    const { name, url, read } = FEEDS[feed];
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
    if (!res?.ok) throw new HttpError(502, `${name} did not answer. Try again later.`);
    const jobs = read((await res.json()) as never).slice(0, 50);
    // One place after the other, and not too many: the map service is free and shared.
    const places = new Map<string, Awaited<ReturnType<typeof locate>>>();
    for (const job of jobs) if (!places.has(job.location) && places.size < NEW_PLACES) places.set(job.location, await locate(job.location));
    await Promise.all(jobs.map((job) => Job.updateOne({ title: job.title, company: job.company }, { $set: { ...job, point: places.get(job.location) ?? null } }, { upsert: true, runValidators: true })));
    return { count: jobs.length };
  });
