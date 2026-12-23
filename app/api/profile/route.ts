import { NextRequest } from 'next/server';
import { handle, readBody, requireUser } from '@/lib/http';
import { profileSchema } from '@/lib/validations';
import User from '@/models/User';

export const PATCH = (req: NextRequest) =>
  handle(async () => {
    const { userId } = await requireUser();
    await User.updateOne({ _id: userId }, { $set: await readBody(req, profileSchema) });
    return {};
  });
