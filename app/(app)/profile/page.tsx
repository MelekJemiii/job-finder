import ProfileForm from '@/components/ProfileForm';
import { currentProfile } from '@/lib/data';

export const metadata = { title: 'Profile' };

export default async function Page() {
  return <ProfileForm person={await currentProfile()} />;
}
