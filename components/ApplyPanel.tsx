'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { InterviewQuestion } from '@/lib/assistant';
import { api, messageOf } from '@/lib/client';
import { STAGE_NAMES, type Application, type Job, type Stage } from '@/types';

export default function ApplyPanel({ job, card, ai, hasResume }: { job: Job; card: Application | null; ai: boolean; hasResume: boolean }) {
  const router = useRouter();
  const [letter, setLetter] = useState(card?.letter ?? '');
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  const run = async (label: string, work: () => Promise<string | void>) => {
    setBusy(label);
    setError('');
    setDone('');
    try {
      setDone((await work()) ?? '');
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy('');
  };

  const move = (stage: Stage) =>
    run('Saving…', async () => {
      await api('applications', 'POST', { jobId: job._id, stage });
      router.refresh();
    });

  const saveLetter = () =>
    run('Saving…', async () => {
      const id = card?._id ?? (await api<{ id: string }>('applications', 'POST', { jobId: job._id, stage: 'saved' })).id;
      await api(`applications/${id}`, 'PATCH', { letter });
      router.refresh();
      return 'Letter saved with this job in your tracker.';
    });

  return (
    <section className="section stack">
      <div className="row">
        {card ? <p>In your tracker: <Link href="/tracker"><strong>{STAGE_NAMES[card.stage]}</strong></Link></p> : <button className="btn btn-main" disabled={!!busy} onClick={() => move('saved')}>Save to my tracker</button>}
        {(!card || card.stage === 'saved') && <button className="btn" disabled={!!busy} onClick={() => move('applied')}>I have applied</button>}
        {ai && hasResume && <button className="btn" disabled={!!busy} onClick={() => run('Writing the letter…', async () => setLetter((await api<{ result: string }>('assistant', 'POST', { task: 'letter', jobId: job._id })).result))}>Write a letter</button>}
        {ai && hasResume && <button className="btn" disabled={!!busy} onClick={() => run('Preparing questions…', async () => setQuestions((await api<{ result: InterviewQuestion[] }>('assistant', 'POST', { task: 'questions', jobId: job._id })).result))}>Interview questions</button>}
      </div>
      {ai && !hasResume && <p className="soft">Paste your resume in <Link href="/profile">your profile</Link> and the AI can write a letter and prepare you for the interview.</p>}
      {busy && <p role="status">{busy}</p>}
      {done && <p role="status">{done}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {letter && (
        <div className="stack">
          <h2>Your letter</h2>
          <textarea className="input" rows={15} value={letter} onChange={(e) => setLetter(e.target.value)} aria-label="Cover letter" />
          <p className="soft">Check that every word is true before you send it.</p>
          <div className="row">
            <button className="btn btn-main" disabled={!!busy} onClick={saveLetter}>Save letter</button>
            <button className="btn" onClick={() => navigator.clipboard.writeText(letter)}>Copy letter</button>
          </div>
        </div>
      )}
      {questions && (
        <div>
          <h2>Questions to prepare</h2>
          <dl className="qa">{questions.map((q) => <div key={q.question}><dt>{q.question}</dt><dd className="soft">{q.tip}</dd></div>)}</dl>
        </div>
      )}
    </section>
  );
}
