import { NextRequest } from 'next/server';
import { isValidObjectId } from 'mongoose';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { applicationUpdateSchema } from '@/lib/validations';
import Application from '@/models/Application';

type Context = { params: Promise<{ id: string }> };

/** The user id is part of the filter, so nobody can reach someone else's card. */
async function mine({ params }: Context) {
  const { userId } = await requireUser();
  const { id } = await params;
  if (!isValidObjectId(id)) throw new HttpError(404, 'This card no longer exists.');
  return { _id: id, userId };
}

export const PATCH = (req: NextRequest, context: Context) =>
  handle(async () => {
    const filter = await mine(context);
    const { matchedCount } = await Application.updateOne(filter, { $set: await readBody(req, applicationUpdateSchema) });
    if (!matchedCount) throw new HttpError(404, 'This card no longer exists.');
    return {};
  });

export const DELETE = (_req: NextRequest, context: Context) =>
  handle(async () => {
    await Application.deleteOne(await mine(context));
    return {};
  });
