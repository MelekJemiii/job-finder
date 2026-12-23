'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { interviewIcs } from '@/lib/calendar';
import { api, messageOf } from '@/lib/client';
import { journeyOf } from '@/lib/journey';
import { reminder } from '@/lib/prepare';
import { leaveAt, trip } from '@/lib/travel';
import { STAGES, STAGE_NAMES, type Application, type Profile, type Stage } from '@/types';
import Icon from './Icon';
import { AddJob, PassDetails } from './TripForms';

const REMIND_AFTER = 7;
const day = (iso: string, weekday = false) => new Date(iso.length === 10 ? `${iso}T12:00` : iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(weekday && { weekday: 'short' }) });
const daysSince = (iso: string, now: string) => Math.max(0, Math.floor((Date.parse(now) - Date.parse(iso)) / 86_400_000));
const minutesTo = (card: Application, person: Profile) => (card.point && person.point ? trip(person.point, card.point) : null);

export function download(name: string, text: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function facts(card: Application, person: Profile, now: string): [string, string][] {
  const min = minutesTo(card, person);
  if (card.stage === 'interview' && card.interviewAt) {
    return [['Date', day(card.interviewAt, true)], ['Time', card.interviewAt.slice(11, 16)], ...(min !== null && min < 180 ? [['Leave home', leaveAt(card.interviewAt, min)] as [string, string]] : [])];
  }
  if (card.stage === 'offer' && card.answerBy) return [['Answer before', day(card.answerBy, true)]];
  if (card.stage === 'applied' && card.appliedAt) {
    const days = daysSince(card.appliedAt, now);
    return [['Sent', day(card.appliedAt)], ['Waiting', days === 1 ? '1 day' : `${days} days`], ['Answer', days >= REMIND_AFTER ? 'Delayed' : 'On time']];
  }
  return [['Letter', card.letter ? 'Ready' : 'Not written'], ['Updated', day(card.updatedAt)]];
}

function Side({ card, person, now, edit }: { card: Application; person: Profile; now: string; edit: () => void }) {
  if (card.stage === 'interview') {
    return (
      <>
        <strong>Bring</strong><span>Your letter</span><span>Two questions for them</span>
        {card.interviewAt
          ? <button className="btn btn-small" style={{ marginTop: 'auto' }} onClick={() => download('interview.ics', interviewIcs(card, minutesTo(card, person) ?? 60), 'text/calendar')}><Icon name="cal" /> To my calendar</button>
          : <button className="btn btn-small" style={{ marginTop: 'auto' }} onClick={edit}>Add the date</button>}
      </>
    );
  }
  if (card.stage === 'applied' && card.appliedAt && daysSince(card.appliedAt, now) >= REMIND_AFTER) {
    const mail = reminder(person.name, card.title, daysSince(card.appliedAt, now));
    return <><strong>Time to act</strong><span>A short, friendly reminder is ready.</span><a className="btn btn-small" style={{ marginTop: 'auto' }} href={`mailto:?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`}><Icon name="mail" /> Open it in my mail</a></>;
  }
  if (card.stage === 'applied') return <><strong>Nothing to do</strong><span>If you hear nothing for {REMIND_AFTER} days, a reminder will be ready here.</span></>;
  if (card.stage === 'offer') return <><strong>Well done</strong><span>{card.answerBy ? 'Ask your last questions before you answer.' : 'When do they need your answer?'}</span>{!card.answerBy && <button className="btn btn-small" style={{ marginTop: 'auto' }} onClick={edit}>Add the date</button>}</>;
  if (card.stage === 'rejected') return <><strong>Closed</strong><span>Your letter and notes stay here for the next one.</span></>;
  return <><strong>Next step</strong><span>{card.letter ? 'Send it, then mark it as applied.' : 'Write your letter.'}</span><button className="btn btn-small" style={{ marginTop: 'auto' }} onClick={edit}>{card.letter ? 'Read my letter' : 'Write it'}</button></>;
}

export default function Trips({ cards, person, ai, open, now }: { cards: Application[]; person: Profile; ai: boolean; open: string; now: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<string>(cards.some((c) => c._id === open) ? open : '');
  const [show, setShow] = useState<Stage | ''>('');
  const [asking, setAsking] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editing) dialog.current?.showModal();
  }, [editing]);
  const change = async (work: () => Promise<unknown>) => {
    setError('');
    try {
      await work();
      router.refresh();
    } catch (e) {
      setError(messageOf(e));
    }
  };
  const journey = journeyOf(cards, Date.parse(now));
  const count = (s: Stage) => cards.filter((c) => c.stage === s).length;
  const shown = cards.filter((c) => (show ? c.stage === show : c.stage !== 'rejected'));
  const card = cards.find((c) => c._id === editing);

  return (
    <>
      <div className="page-head">
        <h1>My trips</h1>
        <button className="btn btn-main" onClick={() => setEditing('new')}><Icon name="plus" size={22} /> Add a job from another site</button>
      </div>
      <div className="row" role="group" aria-label="Show" style={{ marginBottom: 24 }}>
        <button className="chip tag" aria-pressed={!show} onClick={() => setShow('')}>In progress</button>
        {STAGES.map((s) => <button key={s} className="chip tag" aria-pressed={show === s} onClick={() => setShow(s)}>{STAGE_NAMES[s]} {count(s)}</button>)}
      </div>
      {journey.sent > 0 && (
        <ol className="line" aria-label="Your applications so far">
          {([['Sent', journey.sent, journey.week ? `${journey.week} this week` : 'None this week'], ['Answered', journey.answered, journey.rate !== null ? `${journey.rate}% of them` : ''], ['Interviews', journey.interviews, ''], ['Offers', journey.offers, '']] as const).map(([name, count, note]) => (
            <li key={name} data-reached={count > 0}><b>{count}</b><strong>{name}</strong>{note && <span>{note}</span>}</li>
          ))}
        </ol>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {!shown.length && <p>{cards.length ? 'Nothing at this step.' : <>No trips yet. Save a job from <Link href="/jobs">the board</Link>, or paste the link of one you found elsewhere.</>}</p>}
      <div className="passes">
        {shown.map((c) => (
          <article key={c._id} className="pass">
            <div className="pass-main">
              <div className="row"><strong>{c.company || 'Company not known'}</strong><span className="status push" data-stage={c.stage}>{STAGE_NAMES[c.stage]}</span></div>
              <div className="route">
                <div><p className="cond" style={{ fontSize: '2.4rem' }}>You</p><p>{person.preferredLocation || 'Home'}</p></div>
                <span className="dash" aria-hidden="true" />
                <div><h2 className="cond" style={{ fontSize: c.title.length > 14 ? '1.9rem' : '2.4rem' }}>{c.title}</h2><p>{c.location || 'Place not known'}</p></div>
              </div>
              <dl className="facts">{facts(c, person, now).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <div className="pass-tools">
                <select className="input" aria-label={`Step for ${c.title}`} value={c.stage} onChange={(e) => change(() => api(`applications/${c._id}`, 'PATCH', { stage: e.target.value }))}>{STAGES.map((s) => <option key={s} value={s}>{STAGE_NAMES[s]}</option>)}</select>
                <button className="btn btn-pale btn-small" onClick={() => setEditing(c._id)}>Letter and dates</button>
                {c.stage !== 'rejected' && <Link className="btn btn-pale btn-small" href={`/check/${c._id}`}>Practise</Link>}
                {c.url && <a className="btn btn-pale btn-small" href={c.url} target="_blank" rel="noopener noreferrer">See the ad</a>}
                <button className="btn btn-pale btn-small" aria-label={`Delete the pass for ${c.title}`} onBlur={() => setAsking('')} onClick={() => (asking === c._id ? change(() => api(`applications/${c._id}`, 'DELETE')) : setAsking(c._id))}>{asking === c._id ? 'Delete for good' : <Icon name="trash" />}</button>
              </div>
            </div>
            <div className="pass-side"><Side card={c} person={person} now={now} edit={() => setEditing(c._id)} /></div>
          </article>
        ))}
      </div>
      <dialog ref={dialog} aria-label={editing === 'new' ? 'Add a job' : 'Letter and dates'} onClose={() => setEditing('')}>
        {editing === 'new' && <AddJob close={() => dialog.current?.close()} />}
        {card && <PassDetails key={card._id} card={card} person={person} ai={ai} close={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}
