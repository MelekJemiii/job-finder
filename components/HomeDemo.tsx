'use client';
import { useMemo, useState } from 'react';
import { matchJobs } from '@/lib/matcher';
import samples from '@/lib/sample-jobs.json';
import type { Job } from '@/types';
import JobAd from './JobAd';

const SKILLS = ['React', 'TypeScript', 'CSS', 'JavaScript', 'Node.js', 'Python', 'SQL', 'PostgreSQL', 'Docker', 'AWS', 'Power BI', 'Figma'];
const jobs = samples.map((job, i) => ({ ...job, _id: String(i), isActive: true, createdAt: '' })) as Job[];

/** The real matching on example ads, so people can try it before they sign up. */
export default function HomeDemo() {
  const [skills, setSkills] = useState(['React', 'TypeScript', 'CSS', 'Node.js', 'PostgreSQL']);
  const matches = useMemo(() => matchJobs({ skills, experienceLevel: 'Mid', preferredLocation: 'Lyon' }, jobs), [skills]);
  const top = matches.filter((m) => m.top).length;

  return (
    <section className="wrap demo stack">
      <h2>What can you do?</h2>
      <ul className="chips">
        {SKILLS.map((s) => (
          <li key={s}>
            <button className="chip" aria-pressed={skills.includes(s)} onClick={() => setSkills(skills.includes(s) ? skills.filter((x) => x !== s) : [...skills, s])}>{s}</button>
          </li>
        ))}
      </ul>
      <p role="status" className="soft">{top === 1 ? '1 ad fits' : `${top} ads fit`} someone in Lyon with a few years of work. These ads are examples.</p>
      <div className="ads">{matches.slice(0, 9).map((m) => <JobAd key={m.job._id} match={m} />)}</div>
    </section>
  );
}
