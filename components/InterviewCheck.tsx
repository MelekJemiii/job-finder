'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Feedback, InterviewQuestion } from '@/lib/assistant';
import { api, messageOf } from '@/lib/client';
import { useSpeech } from '@/lib/speech';
import type { Application } from '@/types';
import Icon from './Icon';

/** One gate per question. The next one opens when the person is happy with the answer. */
export default function InterviewCheck({ card, questions: first, ai }: { card: Application; questions: InterviewQuestion[]; ai: boolean }) {
  const [questions, setQuestions] = useState(first);
  const [passed, setPassed] = useState(card.passed);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const speech = useSpeech(setAnswer, setError);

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
  const current = questions.find((q) => !passed.includes(q.question));
  const list = [...passed.filter((p) => !questions.some((q) => q.question === p)).map((question) => ({ question, tip: '' })), ...questions];

  const check = () => {
    speech.stop();
    run('Listening back to your answer…', async () => setFeedback((await api<{ result: Feedback }>('assistant', 'POST', { task: 'feedback', card: card._id, question: current!.question, answer })).result));
  };
  const pass = () =>
    run('Opening the next gate…', async () => {
      const next = [...passed, current!.question].slice(-12);
      await api(`applications/${card._id}`, 'PATCH', { passed: next });
      setPassed(next);
      setAnswer('');
      setFeedback(null);
    });
  const again = () => run('Starting again…', async () => (await api(`applications/${card._id}`, 'PATCH', { passed: [] }), setPassed([])));
  const fromAi = () => run('Preparing questions from the ad and your resume…', async () => {
    setQuestions((await api<{ result: InterviewQuestion[] }>('assistant', 'POST', { task: 'questions', card: card._id })).result);
    setFeedback(null);
    setAnswer('');
  });

  return (
    <div className="half">
      <div className="stack">
        <h1 style={{ fontSize: 'clamp(2.6rem, 5vw, 4.25rem)', letterSpacing: '-0.05em', lineHeight: 0.95 }}>Interview check</h1>
        <p className="soft">{card.title}{card.company && ` at ${card.company}`}. Answer out loud or in writing. You decide when a gate opens.</p>
        <div className="row">
          {ai && <button className="btn" disabled={!!busy} onClick={fromAi}>New questions from the AI</button>}
          {passed.length > 0 && <button className="btn" disabled={!!busy} onClick={again}>Start again</button>}
          <Link className="btn" href="/trips">Back to my trips</Link>
        </div>
        {busy && <p role="status" style={{ fontSize: '1.125rem' }}>{busy}</p>}
        {error && <p role="alert" className="error" style={{ fontSize: '1.125rem' }}>{error}</p>}
      </div>
      <ol className="gates">
        {list.map((q) => {
          const done = passed.includes(q.question);
          const open = q === current;
          return (
            <li key={q.question} className="gates">
              <div className="gate" data-open={open}>
                <span className={done ? 'ok' : ''}><Icon name={done ? 'check' : open ? 'mic' : 'lock'} size={30} /></span>
                <span>{q.question}</span>
                {done && <strong>Passed</strong>}
              </div>
              {open && (
                <div className="talk paper-text">
                  <p style={{ fontSize: '1.125rem' }}>{q.tip}</p>
                  <textarea className="input" rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={4000} aria-label="Your answer" placeholder={speech.available ? 'Press "Speak" or type your answer' : 'Type your answer the way you would say it'} />
                  <div className="row">
                    {speech.available && <button className={`btn ${speech.listening ? 'btn-main' : 'btn-navy'}`} onClick={speech.listening ? speech.stop : speech.start}><Icon name="mic" /> {speech.listening ? 'Stop' : 'Speak'}</button>}
                    <button className="btn btn-navy" disabled={!!busy || answer.trim().length < 10} onClick={check}>Check my answer</button>
                    <button className={`btn ${feedback?.ok ? 'btn-main' : 'btn-pale'}`} disabled={!!busy} onClick={pass}>{feedback?.ok ? 'Pass this gate' : 'Next question'}</button>
                  </div>
                  {feedback && <div className="said" role="status"><div><strong>Keep</strong><br />{feedback.keep}</div><div><strong>Change</strong><br />{feedback.improve}</div></div>}
                </div>
              )}
            </li>
          );
        })}
        {!current && <li className="gate" data-open="true"><Icon name="check" size={30} /><span>All gates are open. You are ready for this one.</span></li>}
      </ol>
    </div>
  );
}
