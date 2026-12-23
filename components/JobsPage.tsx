'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { api, messageOf } from '@/lib/client';
import { filterMatches, resumeLines, sortByMeaning, summaryOf } from '@/lib/search';
import { LEVELS, type Match, type Stage } from '@/types';
import JobAd from './JobAd';

interface JobsPageProps {
  matches: Match[];
  stages: Record<string, Stage>;
  resume: string;
  hasSkills: boolean;
}

export default function JobsPage({ matches, stages, resume, hasSkills }: JobsPageProps) {
  const [filters, setFilters] = useState({ text: '', place: '', level: '' });
  const [wish, setWish] = useState('');
  const [ranked, setRanked] = useState<{ list: Match[]; by: string } | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const shown = useMemo(() => filterMatches(ranked?.list ?? matches, filters), [ranked, matches, filters]);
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

  const mail = async () => {
    setError('');
    try {
      const { count } = await api<{ count: number }>('alerts', 'POST');
      setStatus(`Sent. Your e-mail has ${count} ${count === 1 ? 'ad' : 'ads'}.`);
    } catch (e) {
      setError(messageOf(e));
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>{hasSkills ? (top === 1 ? '1 ad fits you' : `${top} ads fit you`) : 'All the ads'}</h1>
        {top > 0 && <button className="btn" onClick={mail}>E-mail me these</button>}
      </div>
      {!hasSkills && <p style={{ marginBottom: 20 }}>Nothing can be circled yet. <Link href="/profile">Add your skills</Link>, or paste your resume and let the app find them.</p>}

      <form className="row" style={{ marginBottom: 14 }} onSubmit={(e) => (e.preventDefault(), wish.trim() && rank([wish], `"${wish.trim()}"`))}>
        <input className="input" style={{ flex: '1 1 280px' }} value={wish} onChange={(e) => setWish(e.target.value)} placeholder="Describe the job you want: helping patients, small team, mobile app" aria-label="Describe the job you want" />
        <button className="btn btn-main" disabled={!!status || !wish.trim()}>Find similar ads</button>
        {resumeLines(resume).length > 2 && <button type="button" className="btn" disabled={!!status} onClick={() => rank(resumeLines(resume), 'your resume')}>Closest to my resume</button>}
      </form>
      {ranked && <p style={{ marginBottom: 14 }}>Sorted by how close they are to {ranked.by}, by an AI on your device. <button className="btn btn-small" onClick={() => setRanked(null)}>Back to best fit</button></p>}
      {status && <p role="status" style={{ marginBottom: 14 }}>{status}</p>}
      {error && <p role="alert" className="error" style={{ marginBottom: 14 }}>{error}</p>}

      <div className="filters">
        <label className="field">Title, company or skill<input className="input" value={filters.text} onChange={(e) => setFilters({ ...filters, text: e.target.value })} /></label>
        <label className="field">Place<input className="input" value={filters.place} onChange={(e) => setFilters({ ...filters, place: e.target.value })} /></label>
        <label className="field">
          Level
          <select className="input" value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })}>
            <option value="">All</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <p className="soft" style={{ paddingBottom: 10 }}>{shown.length} of {matches.length} ads</p>
      </div>

      {shown.length ? (
        <div className="ads">{shown.map((m) => <JobAd key={m.job._id} match={m} stage={stages[m.job._id]} href={`/jobs/${m.job._id}`} />)}</div>
      ) : (
        <p className="empty">{matches.length ? 'No ad matches these filters. Remove one to see more.' : 'There are no ads yet. An admin can add some or import them from Remotive.'}</p>
      )}
    </>
  );
}
