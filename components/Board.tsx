'use client';
import { useState, type ReactNode } from 'react';
import { formatSalary } from '@/lib/format';
import { statusOf, tripWord } from '@/lib/matcher';
import type { Match } from '@/types';

const Flap = ({ score, go }: { score: number; go: boolean }) => (
  <span className={`flap ${go ? 'go' : ''}`} data-turn="true" aria-label={`${score}% fit`}>{String(score).padStart(3, ' ').split('').map((d, i) => <b key={i} aria-hidden="true">{d.trim()}</b>)}</span>
);

/** The departures board. Opening a line shows why it fits. */
export default function Board({ matches, tools, actions, note }: { matches: Match[]; tools?: ReactNode; actions: (m: Match) => ReactNode; note?: (m: Match) => string | undefined }) {
  const [open, setOpen] = useState(matches[0]?.job._id ?? '');
  return (
    <div className="board">
      {tools && <div className="board-tools">{tools}</div>}
      <div className="cols cols-head" aria-hidden="true"><span>Fit</span><span>Job</span><span>Company</span><span>Place</span><span>Salary</span><span>Status</span></div>
      {matches.map((m, row) => {
        const { job } = m;
        const on = open === job._id;
        const total = m.have.length + m.near.length + m.missing.length;
        return (
          <div key={job._id} style={{ display: 'grid', gap: 4, '--row': row } as React.CSSProperties}>
            <button className="cols flight" aria-expanded={on} onClick={() => setOpen(on ? '' : job._id)}>
              <Flap key={m.score} score={m.score} go={m.top} />
              <span>{job.title}</span>
              <span>{job.company}</span>
              <span>{job.location.replace(/^Remote, .*/, 'Remote')}</span>
              <span>{formatSalary(job.salary, true)}</span>
              <span className={m.top ? 'go' : 'wait'}>{note?.(m) ?? statusOf(m)}</span>
            </button>
            {on && (
              <div className="stub">
                <p>{job.description}</p>
                <dl>
                  <div><dt>Skills</dt><dd>{total ? `${m.have.length} of ${total}` : 'None listed'}</dd></div>
                  <div><dt>Level</dt><dd>{m.levelOk ? 'Enough' : job.experienceLevel}</dd></div>
                  <div><dt>Trip</dt><dd>{tripWord(m)}</dd></div>
                </dl>
                <div className="row">{actions(m)}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
