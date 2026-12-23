import { NextRequest } from 'next/server';
import { isValidObjectId } from 'mongoose';
import { handle, HttpError, readBody, requireUser } from '@/lib/http';
import { locate } from '@/lib/places';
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
    const data = await readBody(req, applicationUpdateSchema);
    const card = await Application.findOne(filter);
    if (!card) throw new HttpError(404, 'This card no longer exists.');
    if (data.stage === 'applied' && card.stage !== 'applied') card.set('appliedAt', new Date().toISOString());
    if (data.location !== undefined && data.location !== card.location) card.set('point', await locate(data.location));
    card.set(data);
    await card.save();
    return {};
  });

export const DELETE = (_req: NextRequest, context: Context) =>
  handle(async () => {
    const gone = await Application.deleteOne(await mine(context));
    if (!gone.deletedCount) throw new HttpError(404, 'This card no longer exists.');
    return {};
  });
