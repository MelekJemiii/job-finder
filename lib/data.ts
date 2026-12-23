import { redirect } from 'next/navigation';
import { isValidObjectId } from 'mongoose';
import ApplicationModel from '@/models/Application';
import JobModel from '@/models/Job';
import UserModel from '@/models/User';
import type { Application, Job, Profile } from '@/types';
import { getAuthUser } from './auth';
import { unseal } from './crypt';
import { connectDB } from './mongodb';

const EMPTY_CARD = { description: '', requiredSkills: [], location: '', point: null, interviewAt: '', answerBy: '', appliedAt: null, passed: [], letter: '', note: '' };

/** Older cards miss the newer fields, and the private texts are encrypted. */
const open = (card: Application): Application => ({ ...EMPTY_CARD, ...card, letter: unseal(card.letter ?? ''), note: unseal(card.note ?? '') });

/** Database documents hold objects (ids, dates) that cannot be sent to the browser as they are. */
const plain = <T>(value: unknown): T => JSON.parse(JSON.stringify(value));

export async function findProfile(id: string): Promise<Profile | null> {
  await connectDB();
  const user = await UserModel.findById(id).select('-password').lean();
  // Accounts from an older version miss the newer fields.
  return user && plain<Profile>({ ...user, resume: unseal(user.resume ?? ''), point: user.point ?? null, maxTrip: user.maxTrip ?? 0, alerts: user.alerts ?? false });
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
  const cards = await ApplicationModel.find({ userId }).sort({ updatedAt: -1 }).lean();
  return plain<Application[]>(cards).map(open);
}

export async function findCard(userId: string, id: string): Promise<Application | null> {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const card = await ApplicationModel.findOne({ _id: id, userId }).lean();
  return card && open(plain<Application>(card));
}
