import Passport from '@/components/Passport';
import { applicationsOf, currentProfile } from '@/lib/data';

export const metadata = { title: 'Passport' };

export default async function Page() {
  const person = await currentProfile();
  return <Passport person={person} trips={await applicationsOf(person._id)} />;
}
