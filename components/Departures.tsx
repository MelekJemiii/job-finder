'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { api, messageOf } from '@/lib/client';
import type { Lesson } from '@/lib/learn';
import { filterMatches, resumeLines, sortByMeaning, summaryOf } from '@/lib/search';
import { LEVELS, STAGE_NAMES, type Match, type Profile, type Stage } from '@/types';
import Board from './Board';
import Icon from './Icon';

const JobMap = dynamic(() => import('./JobMap'), { ssr: false });
const ONLY = { all: 'All jobs', top: 'Boarding now', remote: 'Remote', near: 'Near me' } as const;

export default function Departures({ matches, lessons, stages, person, mail }: { matches: Match[]; lessons: Lesson[]; stages: Record<string, Stage>; person: Profile; mail: boolean }) {
  const router = useRouter();
  const [only, setOnly] = useState<keyof typeof ONLY>('all');
  const [filters, setFilters] = useState({ text: '', place: '', level: '' });
  const [pay, setPay] = useState(0);
  const [view, setView] = useState<'board' | 'map'>('board');
  const [wish, setWish] = useState('');
  const [ranked, setRanked] = useState<{ list: Match[]; by: string } | null>(null);
  const [alerts, setAlerts] = useState(person.alerts);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const shown = useMemo(
    () =>
      filterMatches(ranked?.list ?? matches, filters).filter(
        (m) => (only === 'all' || (only === 'top' && m.top) || (only === 'remote' && m.remote) || (only === 'near' && m.trip !== null && m.trip <= (person.maxTrip || 45))) && (!pay || m.job.salary.max >= pay)
      ),
    [ranked, matches, filters, only, pay, person.maxTrip]
  );
  const top = matches.filter((m) => m.top).length;

  const rank = async (texts: string[], by: string) => {
    setError('');
    setStatus('Reading the ads…');
    try {
      const { embed } = await import('@/lib/meaning');
      const vectors = await embed([...matches.map((m) => summaryOf(m.job)), ...texts], (p) => setStatus(`Loading the model, ${p}%`));
      setRanked({ list: sortByMeaning(matches, vectors.slice(0, matches.length), vectors.slice(matches.length)), by });
    } catch (e) {
      console.error(e);
      setError('The model could not be loaded. Check your connection and try again.');
    }
    setStatus('');
  };
  const run = async (work: () => Promise<unknown>) => {
    setError('');
    try {
      await work();
    } catch (e) {
      setError(messageOf(e));
    }
  };
  const save = (jobId: string, stage: Stage) => run(async () => (await api('applications', 'POST', { jobId, stage }), router.refresh()));
  const toggleAlerts = () => run(async () => (await api('profile', 'PATCH', { alerts: !alerts }), setAlerts(!alerts), setStatus(alerts ? 'No more e-mails about new jobs.' : `You get an e-mail at ${person.email} on the days when a new job fits you.`)));

  return (
    <>
      <div className="page-head">
        <h1>{person.skills.length ? (top === 1 ? 'One job is boarding' : `${top} jobs are boarding`) : 'Departures'}</h1>
        <div className="row" role="group" aria-label="View">
          <button className="btn" aria-pressed={view === 'board'} onClick={() => setView('board')}><Icon name="list" /> Board</button>
          <button className="btn" aria-pressed={view === 'map'} onClick={() => setView('map')}><Icon name="pin" /> Map</button>
        </div>
      </div>
      {!person.skills.length && <p style={{ marginBottom: 20 }}>The board cannot tell what fits you yet. <Link href="/passport">Fill in your passport</Link>: paste your resume and the app finds your skills.</p>}

      <form className="search" onSubmit={(e) => (e.preventDefault(), wish.trim() && rank([wish], `"${wish.trim()}"`))}>
        <input className="input" value={wish} onChange={(e) => setWish(e.target.value)} placeholder="Describe where you want to go: a small team, helping patients, a mobile app" aria-label="Describe the job you want" />
        <button className="btn btn-main" disabled={/…|%/.test(status)}>Find a job</button>
      </form>
      {resumeLines(person.resume).length > 2 && !ranked && <p style={{ marginBottom: 14 }}><button className="btn btn-small" onClick={() => rank(resumeLines(person.resume), 'your resume')}>Sort by my resume</button></p>}
      {ranked && <p style={{ marginBottom: 14 }}>Sorted by how close they are to {ranked.by}, by an AI on your device. <button className="btn btn-small" onClick={() => setRanked(null)}>Back to best fit</button></p>}
      {status && <p role="status" style={{ marginBottom: 14 }}>{status}</p>}
      {error && <p role="alert" className="error" style={{ marginBottom: 14 }}>{error}</p>}

      {view === 'map' ? (
        <>
          <JobMap matches={shown} home={person.point} />
          <p className="soft" style={{ marginTop: 12 }}>{shown.filter((m) => !m.job.point && !m.remote).length ? 'Some jobs have no exact place and are not on the map. ' : ''}Trip times are estimates.{!person.point && <> <Link href="/passport">Add your city</Link> to see how far each job is.</>}</p>
        </>
      ) : (
        <Board
          key={ranked?.by ?? 'fit'}
          matches={shown}
          note={(m) => (stages[m.job._id] ? STAGE_NAMES[stages[m.job._id]] : undefined)}
          tools={
            <>
              {(Object.keys(ONLY) as (keyof typeof ONLY)[]).filter((k) => k !== 'near' || person.point).map((k) => <button key={k} className="btn btn-small" aria-pressed={only === k} onClick={() => setOnly(k)}>{ONLY[k]}</button>)}
              <select className="input" aria-label="Level" value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })}><option value="">Every level</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
              <select className="input" aria-label="Salary" value={pay} onChange={(e) => setPay(Number(e.target.value))}><option value={0}>Any salary</option>{[30, 40, 50, 60].map((k) => <option key={k} value={k * 1000}>Up to {k}k or more</option>)}</select>
              <input className="input" style={{ width: 220, minHeight: 48 }} placeholder="Title, company or skill" aria-label="Title, company or skill" value={filters.text} onChange={(e) => setFilters({ ...filters, text: e.target.value })} />
              {mail && <button className="btn btn-small push" aria-pressed={alerts} onClick={toggleAlerts}><Icon name="bell" /> {alerts ? 'Calling you for new ones' : 'Call me for new ones'}</button>}
            </>
          }
          actions={(m) => (
            <>
              <Link className="btn btn-line" href={`/jobs/${m.job._id}`}>See the job</Link>
              {stages[m.job._id] ? <Link className="btn btn-navy" href="/trips">My pass</Link> : <button className="btn btn-navy" onClick={() => save(m.job._id, 'saved')}>Save it</button>}
            </>
          )}
        />
      )}
      {view === 'board' && lessons.length > 0 && !ranked && only === 'all' && (
        <section className="learn">
          <h2>One skill away</h2>
          <p className="soft">Each of these would put more jobs on boarding. Learn one, use it once for real, then add it to your passport.</p>
          <ul>
            {lessons.map((l) => (
              <li key={l.skill} className="box">
                <strong className="cond">{l.skill}</strong>
                <span>{l.opens === 1 ? '1 more job' : `${l.opens} more jobs`}, asked for in {l.asked}{l.like && `. Close to your ${l.like}`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {view === 'board' && !shown.length && <p style={{ marginTop: 18 }}>{matches.length ? 'No job matches these filters. Remove one to see more.' : 'There are no jobs yet. An admin can add some or import them from Remotive.'}</p>}
      {view === 'board' && shown.length > 0 && <p className="soft" style={{ marginTop: 14 }}>{shown.length} of {matches.length} jobs. Fit counts your skills for 70 points, and your level and the trip for 15 each.</p>}
    </>
  );
}
