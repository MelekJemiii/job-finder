import { NextRequest } from 'next/server';
import { findJob } from '@/lib/data';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { applicationSchema } from '@/lib/validations';
import Application from '@/models/Application';

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const input = await readBody(req, applicationSchema);
    if (!('jobId' in input)) return { id: String((await Application.create({ ...input, userId }))._id) };

    const job = await findJob(input.jobId);
    if (!job) throw new HttpError(404, 'This job no longer exists.');
    const card = await Application.findOneAndUpdate(
      { userId, jobId: job._id },
      { $set: { stage: input.stage }, $setOnInsert: { title: job.title, company: job.company, url: job.url } },
      { upsert: true, returnDocument: 'after' }
    );
    return { id: String(card._id) };
  });
