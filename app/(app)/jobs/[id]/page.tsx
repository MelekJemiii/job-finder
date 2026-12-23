import Link from 'next/link';
import { notFound } from 'next/navigation';
import JobActions from '@/components/JobActions';
import JobMapBox from '@/components/JobMapBox';
import { applicationsOf, currentProfile, findJob, openJobs } from '@/lib/data';
import { sourceOf } from '@/lib/feeds';
import { formatDate, formatSalary } from '@/lib/format';
import { matchJob, tripWord } from '@/lib/matcher';
import { otherSkills } from '@/lib/tagger';
import { comparePay } from '@/lib/salary';
import { MODES, minutes, showTrip, type Mode } from '@/lib/travel';

export const metadata = { title: 'Job' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const person = await currentProfile();
  const job = await findJob((await params).id);
  if (!job) notFound();
  const [cards, jobs] = await Promise.all([applicationsOf(person._id), openJobs()]);
  const match = matchJob(person, job);
  const card = cards.find((a) => a.jobId === job._id) ?? null;
  const pay = comparePay(job, jobs);
  const total = match.have.length + match.near.length + match.missing.length;
  const skillPoints = total ? Math.round(((match.have.length + match.near.length / 2) / total) * 70) : 0;

  const listed = new Set(job.requiredSkills.map((s) => s.toLowerCase()));
  const mine = `${person.skills.join('\n')}\n${person.resume}`.toLowerCase();
  const others = otherSkills(job.description).filter((s) => !listed.has(s.toLowerCase())).map((name) => ({ name, mine: mine.includes(name.toLowerCase()) }));

  return (
    <div className="detail">
      <div className="stack">
      <article className="paper stack">
        <h1>{job.title}</h1>
        <p style={{ fontSize: '1.375rem' }}><strong>{job.company}</strong>, {job.location}</p>
        <dl className="facts">
          <div><dt>Salary</dt><dd>{formatSalary(job.salary, true)}</dd></div>
          <div><dt>Level</dt><dd>{job.experienceLevel}</dd></div>
          <div><dt>Published</dt><dd>{formatDate(job.createdAt)}</dd></div>
        </dl>
        {!job.isActive && <p className="error">This job is closed.</p>}
        <JobActions jobId={job._id} url={job.url} card={card && { _id: card._id, stage: card.stage }} />
        <p className="prose">{job.description}</p>
        {sourceOf(job.url) && <p className="soft">Source: <a href={job.url} target="_blank" rel="noopener noreferrer">{sourceOf(job.url)}</a></p>}
      </article>
        {pay.length > 0 && (
          <section className="box stack">
            <h2>The salary, next to others</h2>
            <ul className="pay">{pay.map((r) => <li key={r.id} data-this={r.id === job._id}><span>{r.title}</span><span>{formatSalary({ min: r.min, max: r.max, currency: job.salary.currency }, true)}</span><span className="bar" aria-hidden="true"><i style={{ left: `${Math.min(r.left, 97)}%`, width: `${r.width}%` }} /></span></li>)}</ul>
            <p className="soft">The open jobs on this board with the closest skills.</p>
          </section>
        )}
      </div>
      <aside className="stack">
        <section className="box stack">
          <p className="score" aria-label={`${match.score}% fit`}>{match.score}</p>
          <ul className="reasons">
            <li><span>{total ? `${match.have.length} of ${total} skills${match.near.length ? `, ${match.near.length} close` : ''}` : 'No skills listed'}</span><b>{skillPoints} of 70</b></li>
            <li><span>{match.levelOk ? 'Your level is enough' : `It asks for ${job.experienceLevel}, you are ${person.experienceLevel}`}</span><b>{match.levelOk ? 15 : 0} of 15</b></li>
            <li><span>{match.placeOk ? 'The place suits you' : person.preferredLocation ? `Too far from ${person.preferredLocation}` : 'You have not set a city'}</span><b>{match.placeOk ? 15 : 0} of 15</b></li>
          </ul>
          {total > 0 && <ul className="chips">{match.have.map((s) => <li key={s} className="tag">{s}</li>)}{match.near.map((n) => <li key={n.skill} className="tag" data-kind="near">{n.skill}, close to your {n.by}</li>)}{match.missing.map((s) => <li key={s} className="tag" data-kind="missing">{s}, not in your passport</li>)}</ul>}
          {others.length > 0 && <><h3>It may also ask for</h3><ul className="chips">{others.map((o) => <li key={o.name} className="tag" data-kind={o.mine ? undefined : 'missing'}>{o.name}{o.mine && ', in your resume'}</li>)}</ul><p className="soft">Read from the text by a small model. It does not change the score.</p></>}
          <p className="soft"><Link href="/passport">Change my passport</Link></p>
        </section>
        {person.point && job.point && !match.remote && (
          <section className="box stack">
            <h2>{match.trip !== null && match.trip < 180 ? `${tripWord(match)} from home` : 'A long way from home'}</h2>
            <JobMapBox match={match} home={person.point} />
            <ul className="reasons">{(Object.keys(MODES) as Mode[]).map((m) => <li key={m}><span>{MODES[m]}</span><b>{showTrip(minutes(person.point!, job.point!, m))}</b></li>)}</ul>
            <p className="soft">Estimates from the distance. <a href={`https://www.openstreetmap.org/directions?route=${person.point.lat}%2C${person.point.lng}%3B${job.point.lat}%2C${job.point.lng}`} target="_blank" rel="noopener noreferrer">See the real way</a></p>
          </section>
        )}
      </aside>
    </div>
  );
}
