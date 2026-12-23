import { NextRequest } from 'next/server';
import { handle, readBody, requireUser } from '@/lib/http';
import { jobSchema } from '@/lib/validations';
import Job from '@/models/Job';

export const POST = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser('admin');
    const job = await Job.create({ ...(await readBody(req, jobSchema)), postedBy: userId });
    return { id: String(job._id) };
  });
