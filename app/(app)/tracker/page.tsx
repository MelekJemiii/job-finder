import Tracker from '@/components/Tracker';
import { applicationsOf, currentProfile } from '@/lib/data';

export const metadata = { title: 'Tracker' };

export default async function Page() {
  const person = await currentProfile();
  return <Tracker initial={await applicationsOf(person._id)} />;
}
