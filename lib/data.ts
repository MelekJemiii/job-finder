import { redirect } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import ApplicationModel from '@/models/Application';
import JobModel from '@/models/Job';
import UserModel from '@/models/User';
import type { Application, Job, Profile } from '@/types';
import { getAuthUser } from './auth';
import { connectDB } from './mongodb';

/** Database documents hold objects (ids, dates) that cannot be sent to the browser as they are. */
const plain = <T>(value: unknown): T => JSON.parse(JSON.stringify(value));

export async function findProfile(id: string): Promise<Profile | null> {
  await connectDB();
  const user = await UserModel.findById(id).select('-password').lean();
  return user && plain<Profile>({ ...user, resume: user.resume ?? '' });
}

/** The signed-in person, or the sign-in page. */
export async function currentProfile(): Promise<Profile> {
  const session = await getAuthUser();
  const profile = session && (await findProfile(session.userId));
  if (!profile) redirect('/login');
  return profile;
}

export async function openJobs(): Promise<Job[]> {
  await connectDB();
  return plain(await JobModel.find({ isActive: true }).sort({ createdAt: -1 }).limit(500).lean());
}

export async function allJobs(): Promise<Job[]> {
  await connectDB();
  return plain(await JobModel.find().sort({ createdAt: -1 }).limit(1000).lean());
}

export async function findJob(id: string): Promise<Job | null> {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  return plain(await JobModel.findById(id).lean());
}

export async function applicationsOf(userId: string): Promise<Application[]> {
  await connectDB();
  return plain(await ApplicationModel.find({ userId }).sort({ updatedAt: -1 }).lean());
}
