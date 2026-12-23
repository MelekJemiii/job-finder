import { NextResponse } from 'next/server';
import type { z } from 'zod';
import { getAuthUser, type JWTPayload } from './auth';
import { connectDB } from './mongodb';

/** Thrown anywhere in a route to answer with an error that the person can read. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

type Answer = object | NextResponse;

/** Runs a route: connects the database, and turns errors into JSON without leaking details. */
export async function handle(work: () => Promise<Answer>): Promise<NextResponse> {
  try {
    await connectDB();
    const answer = await work();
    return answer instanceof NextResponse ? answer : NextResponse.json(answer);
  } catch (error) {
    if (error instanceof HttpError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error(error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

export async function requireUser(role?: 'admin'): Promise<JWTPayload> {
  const user = await getAuthUser();
  if (!user) throw new HttpError(401, 'Sign in first.');
  if (role && user.role !== role) throw new HttpError(403, 'Only an admin can do this.');
  return user;
}

export async function readBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.output<T>> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
  return parsed.data;
}
