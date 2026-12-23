import { NextRequest } from 'next/server';
import { findJob } from '@/lib/data';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { locate } from '@/lib/places';
import { findSkills } from '@/lib/skills';
import { applicationSchema } from '@/lib/validations';
import Application from '@/models/Application';

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    const input = await readBody(req, applicationSchema);
    const applied = input.stage === 'applied' ? { appliedAt: new Date().toISOString() } : {};
    if (!('jobId' in input)) {
      const requiredSkills = findSkills(`${input.title}\n${input.description}`).slice(0, 12);
      return { id: String((await Application.create({ ...input, ...applied, requiredSkills, point: await locate(input.location), userId }))._id) };
    }
    const job = await findJob(input.jobId);
    if (!job) throw new HttpError(404, 'This job no longer exists.');
    const card = await Application.findOneAndUpdate(
      { userId, jobId: job._id },
      {
        $set: { stage: input.stage, ...applied },
        // A copy of the ad, so that the pass still works when the ad is gone.
        $setOnInsert: { title: job.title, company: job.company, url: job.url, description: job.description, requiredSkills: job.requiredSkills, location: job.location, point: job.point },
      },
      { upsert: true, returnDocument: 'after' }
    );
    return { id: String(card._id) };
  });
