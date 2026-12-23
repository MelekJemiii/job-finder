import Departures from '@/components/Departures';
import { applicationsOf, currentProfile, openJobs } from '@/lib/data';
import { matchJobs } from '@/lib/matcher';
import type { Stage } from '@/types';

export const metadata = { title: 'Departures' };

export default async function Page() {
  const person = await currentProfile();
  const [jobs, cards] = await Promise.all([openJobs(), applicationsOf(person._id)]);
  const stages = Object.fromEntries(cards.filter((a) => a.jobId).map((a) => [a.jobId, a.stage])) as Record<string, Stage>;
  return <Departures matches={matchJobs(person, jobs)} stages={stages} person={person} mail={Boolean(process.env.SMTP_HOST && process.env.CRON_SECRET)} />;
}
