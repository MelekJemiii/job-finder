import JobsPage from '@/components/JobsPage';
import { applicationsOf, currentProfile, openJobs } from '@/lib/data';
import { matchJobs } from '@/lib/matcher';
import type { Stage } from '@/types';

export const metadata = { title: 'Ads' };

export default async function Page() {
  const person = await currentProfile();
  const [jobs, applications] = await Promise.all([openJobs(), applicationsOf(person._id)]);
  const stages = Object.fromEntries(applications.filter((a) => a.jobId).map((a) => [a.jobId, a.stage])) as Record<string, Stage>;
  return <JobsPage matches={matchJobs(person, jobs)} stages={stages} resume={person.resume} hasSkills={person.skills.length > 0} />;
}
