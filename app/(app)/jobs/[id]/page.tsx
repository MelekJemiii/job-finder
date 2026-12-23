import Link from 'next/link';
import { notFound } from 'next/navigation';
import ApplyPanel from '@/components/ApplyPanel';
import { PenCircle } from '@/components/JobAd';
import { applicationsOf, currentProfile, findJob } from '@/lib/data';
import { formatDate, formatSalary } from '@/lib/format';
import { hasAi } from '@/lib/llm';
import { matchJob } from '@/lib/matcher';

export const metadata = { title: 'Ad' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const person = await currentProfile();
  const job = await findJob((await params).id);
  if (!job) notFound();
  const match = matchJob(person, job);
  const card = (await applicationsOf(person._id)).find((a) => a.jobId === job._id) ?? null;

  return (
    <div className="detail">
      <article>
        <h1>{job.title}</h1>
        <p><strong>{job.company}</strong>, {job.location}</p>
        <p>{formatSalary(job.salary)}. {job.experienceLevel === 'Any' ? 'All levels' : `${job.experienceLevel} level`}. Published {formatDate(job.createdAt)}.</p>
        {!job.isActive && <p className="error">This job is closed.</p>}
        <p className="prose section">{job.description}</p>
        {job.url && <p style={{ marginTop: 20 }}><a className="btn" href={job.url} target="_blank" rel="noopener noreferrer">Open the original ad</a>{job.url.includes('//remotive.com') && ' Source: Remotive'}</p>}
        <ApplyPanel job={job} card={card} ai={hasAi()} hasResume={person.resume.length >= 80} />
      </article>
      <aside className="fitbox stack" data-top={match.top}>
        {match.top && <PenCircle />}
        <p className="score">{match.score}% fit</p>
        {match.have.length > 0 && <div><h3>You have</h3><ul className="chips" style={{ marginTop: 6 }}>{match.have.map((s) => <li key={s} className="tag">{s}</li>)}</ul></div>}
        {match.missing.length > 0 && <div><h3>Not in your profile</h3><ul className="chips" style={{ marginTop: 6 }}>{match.missing.map((s) => <li key={s} className="tag" data-kind="missing">{s}</li>)}</ul></div>}
        <ul style={{ paddingLeft: 18 }}>
          <li>{match.levelOk ? 'Your level is enough' : `It asks for ${job.experienceLevel} level, and you are ${person.experienceLevel}`}</li>
          <li>{match.placeOk ? 'The place suits you' : person.preferredLocation ? `It is not in ${person.preferredLocation}` : 'You have not set a city'}</li>
        </ul>
        <p className="soft">Skills count for 70 points, level and place for 15 each. <Link href="/profile">Change my profile</Link></p>
      </aside>
    </div>
  );
}
