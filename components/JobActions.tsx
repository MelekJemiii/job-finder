'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, messageOf } from '@/lib/client';
import { STAGE_NAMES, type Stage } from '@/types';

/** What you can do with a job. Every button first makes sure that it has a pass. */
export default function JobActions({ jobId, url, card }: { jobId: string; url: string; card: { _id: string; stage: Stage } | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const go = async (stage: Stage, next?: (id: string) => string) => {
    setBusy(true);
    setError('');
    try {
      const id = card && (next || card.stage === stage) ? card._id : (await api<{ id: string }>('applications', 'POST', { jobId, stage })).id;
      if (next) router.push(next(id));
      else router.refresh();
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy(false);
  };
  return (
    <>
      <div className="row">
        {url && <a className="btn btn-main" href={url} target="_blank" rel="noopener noreferrer">Open the original ad</a>}
        <button className={`btn ${url ? 'btn-navy' : 'btn-main'}`} disabled={busy} onClick={() => go('saved', (id) => `/trips?open=${id}`)}>Write a letter</button>
        <button className="btn btn-pale" disabled={busy} onClick={() => go('saved', (id) => `/check/${id}`)}>Practise the interview</button>
        {!card && <button className="btn btn-pale" disabled={busy} onClick={() => go('saved')}>Save it</button>}
        {(!card || card.stage === 'saved') && <button className="btn btn-pale" disabled={busy} onClick={() => go('applied')}>I have applied</button>}
      </div>
      {card && <p>In your trips: <strong>{STAGE_NAMES[card.stage]}</strong></p>}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
