import Trips from '@/components/Trips';
import { applicationsOf, currentProfile } from '@/lib/data';
import { hasAi } from '@/lib/llm';

export const metadata = { title: 'My trips' };

export default async function Page({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const person = await currentProfile();
  return <Trips cards={await applicationsOf(person._id)} person={person} ai={hasAi() && person.resume.length >= 80} open={(await searchParams).open ?? ''} now={new Date().toISOString()} />;
}
