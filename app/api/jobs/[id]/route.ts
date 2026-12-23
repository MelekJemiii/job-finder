import { NextRequest } from 'next/server';
import { isValidObjectId } from 'mongoose';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { jobUpdateSchema } from '@/lib/validations';
import Job from '@/models/Job';

type Context = { params: Promise<{ id: string }> };

export const PATCH = (req: NextRequest, { params }: Context) =>
  handle(async () => {
    await requireUser('admin');
    const { id } = await params;
    const data = await readBody(req, jobUpdateSchema);
    if (!isValidObjectId(id) || !(await Job.findByIdAndUpdate(id, { $set: data }))) throw new HttpError(404, 'This job no longer exists.');
    return {};
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  handle(async () => {
    await requireUser('admin');
    const { id } = await params;
    if (isValidObjectId(id)) await Job.findByIdAndDelete(id);
    return {};
  });
