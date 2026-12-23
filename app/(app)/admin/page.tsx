import { redirect } from 'next/navigation';
import AdminPanel from '@/components/AdminPanel';
import { allJobs, currentProfile } from '@/lib/data';

export const metadata = { title: 'Manage ads' };

export default async function Page() {
  if ((await currentProfile()).role !== 'admin') redirect('/jobs');
  return <AdminPanel jobs={await allJobs()} />;
}
