import { notFound } from 'next/navigation';
import InterviewCheck from '@/components/InterviewCheck';
import { currentProfile, findCard } from '@/lib/data';
import { hasAi } from '@/lib/llm';
import { plainQuestions } from '@/lib/prepare';

export const metadata = { title: 'Interview check' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const person = await currentProfile();
  const card = await findCard(person._id, (await params).id);
  if (!card) notFound();
  return <InterviewCheck card={card} questions={plainQuestions(person, card)} ai={hasAi() && person.resume.length >= 80} />;
}
