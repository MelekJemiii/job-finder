'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { api, messageOf } from '@/lib/client';
import { formatDate } from '@/lib/format';
import { STAGES, STAGE_NAMES, type Application, type Stage } from '@/types';

export default function Tracker({ initial }: { initial: Application[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [cards, setCards] = useState(initial);
  const [from, setFrom] = useState(initial);
  const [over, setOver] = useState<Stage | null>(null);
  const [error, setError] = useState('');
  if (from !== initial) {
    setFrom(initial); // the server sent a newer list
    setCards(initial);
  }

  /** Shows the change at once, and puts the old cards back if the server refuses it. */
  const change = async (next: Application[], request: Promise<unknown>) => {
    const before = cards;
    setCards(next);
    setError('');
    try {
      await request;
    } catch (e) {
      setCards(before);
      setError(messageOf(e));
    }
  };
  const update = (id: string, data: Partial<Pick<Application, 'stage' | 'note'>>) => change(cards.map((c) => (c._id === id ? { ...c, ...data } : c)), api(`applications/${id}`, 'PATCH', data));

  const add = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api('applications', 'POST', Object.fromEntries(new FormData(form)));
      form.reset();
      dialog.current?.close();
      setError('');
      router.refresh();
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Tracker</h1>
        <button className="btn btn-main" onClick={() => dialog.current?.showModal()}>Add a job from elsewhere</button>
      </div>
      {error && <p className="error" role="alert" style={{ marginBottom: 12 }}>{error}</p>}
      {!cards.length && <p style={{ marginBottom: 20 }}>Nothing here yet. Open <Link href="/jobs">an ad</Link> and save it, or add a job you found on another site.</p>}
      <div className="board">
        {STAGES.map((stage) => {
          const list = cards.filter((c) => c.stage === stage);
          return (
            <section
              key={stage}
              className="column"
              data-stage={stage}
              data-over={over === stage}
              onDragOver={(e) => (e.preventDefault(), setOver(stage))}
              onDragLeave={() => setOver(null)}
              onDrop={(e) => {
                setOver(null);
                const card = cards.find((c) => c._id === e.dataTransfer.getData('text/plain'));
                if (card && card.stage !== stage) update(card._id, { stage });
              }}
            >
              <h2>{STAGE_NAMES[stage]} <span className="soft">{list.length}</span></h2>
              {list.map((c) => (
                <article key={c._id} className="card" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', c._id)}>
                  <div>
                    <h3>{c.jobId ? <Link href={`/jobs/${c.jobId}`}>{c.title}</Link> : c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer">{c.title}</a> : c.title}</h3>
                    <p>{c.company}</p>
                    <p className="soft">Updated {formatDate(c.updatedAt)}{c.letter && ', letter saved'}</p>
                  </div>
                  <textarea className="input" rows={2} defaultValue={c.note} placeholder="Notes" aria-label={`Notes for ${c.title}`} maxLength={2000} onBlur={(e) => e.target.value !== c.note && update(c._id, { note: e.target.value })} />
                  <div className="row" style={{ flexWrap: 'nowrap' }}>
                    <select className="input" value={c.stage} onChange={(e) => update(c._id, { stage: e.target.value as Stage })} aria-label={`Stage of ${c.title}`}>
                      {STAGES.map((s) => <option key={s} value={s}>{STAGE_NAMES[s]}</option>)}
                    </select>
                    <button className="btn btn-small" onClick={() => change(cards.filter((x) => x._id !== c._id), api(`applications/${c._id}`, 'DELETE'))} aria-label={`Remove ${c.title}`}>Remove</button>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      <dialog ref={dialog} aria-labelledby="add-title">
        <form className="stack" onSubmit={add}>
          <h2 id="add-title">Add a job from elsewhere</h2>
          <label className="field">Job title<input className="input" name="title" required minLength={2} maxLength={120} /></label>
          <label className="field">Company<input className="input" name="company" maxLength={120} /></label>
          <label className="field">Link to the ad<input className="input" name="url" type="url" placeholder="https://" /></label>
          <label className="field">
            Stage
            <select className="input" name="stage">{STAGES.map((s) => <option key={s} value={s}>{STAGE_NAMES[s]}</option>)}</select>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row">
            <button className="btn btn-main">Add job</button>
            <button type="button" className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
