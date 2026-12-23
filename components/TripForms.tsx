'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, messageOf } from '@/lib/client';
import type { Application, Profile } from '@/types';

function useRun() {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const run = async (label: string, work: () => Promise<unknown>) => {
    setBusy(label);
    setError('');
    try {
      await work();
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy('');
  };
  return { busy, run, said: <>{busy && <p role="status">{busy}</p>}{error && <p className="error" role="alert">{error}</p>}</> };
}

/** A job from another site: from its link, or typed in. */
export function AddJob({ close }: { close: () => void }) {
  const router = useRouter();
  const { busy, run, said } = useRun();
  const [form, setForm] = useState({ url: '', title: '', company: '', location: '', description: '' });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });
  const read = () => run('Reading the ad…', async () => {
    const ad = await api<Partial<typeof form>>('read-ad', 'POST', { url: form.url });
    setForm((f) => ({ ...f, title: ad.title || f.title, company: ad.company || f.company, location: ad.location || f.location, description: ad.description || f.description }));
  });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run('Saving…', async () => {
      await api('applications', 'POST', form);
      router.refresh();
      close();
    });
  };
  return (
    <form className="stack" onSubmit={save}>
      <h2>Add a job from another site</h2>
      <label className="field">Link to the ad<input className="input" name="url" type="url" placeholder="https://" value={form.url} onChange={set} /></label>
      <button type="button" className="btn" style={{ justifySelf: 'start' }} disabled={!!busy || !form.url} onClick={read}>Read the ad for me</button>
      {said}
      <div className="two">
        <label className="field">Job title<input className="input" name="title" value={form.title} onChange={set} required minLength={2} maxLength={120} /></label>
        <label className="field">Company<input className="input" name="company" value={form.company} onChange={set} maxLength={120} /></label>
      </div>
      <label className="field">Address or city<input className="input" name="location" value={form.location} onChange={set} maxLength={120} /></label>
      <label className="field">Text of the ad<textarea className="input" name="description" rows={6} value={form.description} onChange={set} maxLength={10_000} placeholder="Used for your letter and your interview questions" /></label>
      <div className="row"><button className="btn btn-main" disabled={!!busy}>Make the pass</button><button type="button" className="btn" onClick={close}>Cancel</button></div>
    </form>
  );
}

export function PassDetails({ card, person, ai, close }: { card: Application; person: Profile; ai: boolean; close: () => void }) {
  const router = useRouter();
  const { busy, run, said } = useRun();
  const [form, setForm] = useState({ letter: card.letter, note: card.note, location: card.location, interviewAt: card.interviewAt, answerBy: card.answerBy });
  const [hint, setHint] = useState('');
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });
  const write = () => run('Writing the letter…', async () => {
    const answer = await api<{ result: string; ai: boolean }>('assistant', 'POST', { task: 'letter', card: card._id });
    setForm((f) => ({ ...f, letter: answer.result }));
    setHint(answer.ai ? 'Written by AI from your resume. Check that every word is true.' : 'A first draft from your passport and the ad. Fill in the part in brackets.');
  });
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run('Saving…', async () => {
      await api(`applications/${card._id}`, 'PATCH', form);
      router.refresh();
      close();
    });
  };
  return (
    <form className="stack" onSubmit={save}>
      <h2>{card.title}{card.company && `, ${card.company}`}</h2>
      <label className="field">Your letter<textarea className="input" name="letter" rows={12} value={form.letter} onChange={set} maxLength={6000} /></label>
      <div className="row">
        <button type="button" className="btn" disabled={!!busy} onClick={write}>{form.letter ? 'Write it again' : 'Write a first version'}</button>
        <button type="button" className="btn" disabled={!form.letter} onClick={() => navigator.clipboard.writeText(form.letter).then(() => setHint('Letter copied.'))}>Copy it</button>
      </div>
      {hint && <p role="status" className="soft">{hint}</p>}
      {!ai && !person.resume && <p className="soft">Paste your resume in your passport for a letter with your own examples.</p>}
      <div className="two">
        <label className="field">Interview<input className="input" name="interviewAt" type="datetime-local" value={form.interviewAt} onChange={set} /></label>
        <label className="field">Answer an offer before<input className="input" name="answerBy" type="date" value={form.answerBy} onChange={set} /></label>
      </div>
      <label className="field">Address<input className="input" name="location" value={form.location} onChange={set} maxLength={120} /></label>
      <label className="field">Notes<textarea className="input" name="note" rows={3} value={form.note} onChange={set} maxLength={2000} /></label>
      {said}
      <div className="row"><button className="btn btn-main" disabled={!!busy}>Save the pass</button><button type="button" className="btn" onClick={close}>Cancel</button></div>
    </form>
  );
}
