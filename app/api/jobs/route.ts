import { NextRequest } from 'next/server';
import { handle, readBody, requireUser } from '@/lib/http';
import { locate } from '@/lib/places';
import { jobSchema } from '@/lib/validations';
import Job from '@/models/Job';

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser('admin');
    const data = await readBody(req, jobSchema);
    const job = await Job.create({ ...data, point: await locate(data.location), postedBy: userId });
    return { id: String(job._id) };
  });
