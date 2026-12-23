'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { matchJobs } from '@/lib/matcher';
import samples from '@/lib/sample-jobs.json';
import { findSkills } from '@/lib/skills';
import type { Job } from '@/types';
import Board from './Board';

const jobs = samples.map((job, i) => ({ ...job, _id: String(i), isActive: true, createdAt: '' })) as Job[];
const LYON = { lat: 45.7597, lng: 4.8422 };
const START = ['React', 'TypeScript', 'CSS', 'Node.js', 'PostgreSQL'];
const ONLY = { all: 'All jobs', top: 'Boarding now', remote: 'Remote', near: 'Near Lyon' } as const;

/** The real matching on example ads, so that people can try it before they sign up. */
export default function HomeBoard() {
  const [text, setText] = useState('');
  const [skills, setSkills] = useState(START);
  const [only, setOnly] = useState<keyof typeof ONLY>('all');
  const [said, setSaid] = useState('');
  const matches = useMemo(() => matchJobs({ skills, experienceLevel: 'Mid', preferredLocation: 'Lyon', point: LYON }, jobs), [skills]);
  const shown = matches.filter((m) => only === 'all' || (only === 'top' && m.top) || (only === 'remote' && m.remote) || (only === 'near' && !m.remote && m.placeOk));

  const look = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findSkills(text);
    if (!found.length) return setSaid('Name a few skills, such as Python, SQL or Figma. You can also paste your whole resume.');
    setSkills(found);
    setOnly('all');
    setSaid(`Found ${found.join(', ')}. The board has turned.`);
  };

  return (
    <section id="board" className="wrap" style={{ paddingBottom: 100 }}>
      <form className="search" onSubmit={look}>
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="What can you do? Python, SQL, Docker" aria-label="Your skills, or your resume as text" />
        <button className="btn btn-main">Turn the board</button>
      </form>
      <p role="status" style={{ minHeight: 30, marginBottom: 12 }}>{said}</p>
      <Board
        key={`${skills} ${only}`}
        matches={shown.slice(0, 8)}
        tools={(Object.keys(ONLY) as (keyof typeof ONLY)[]).map((k) => <button key={k} className="btn btn-small" aria-pressed={only === k} onClick={() => setOnly(k)}>{ONLY[k]}</button>)}
        actions={() => <Link className="btn btn-navy" href="/register">Check in to apply</Link>}
      />
      <p className="soft" style={{ marginTop: 16 }}>These jobs are examples, for someone in Lyon with a few years of work: {skills.slice(0, 8).join(', ')}. Fit counts skills for 70 points, and level and trip for 15 each. Choose a line to see why.</p>
    </section>
  );
}
