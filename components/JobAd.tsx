import Link from 'next/link';
import { formatSalary } from '@/lib/format';
import { STAGE_NAMES, type Match, type Stage } from '@/types';

/** A ring drawn with a pen: it does not close exactly, as by hand. */
export function PenCircle() {
  return (
    <svg className="circle" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d="M72 2.5C46 -1 15 0.5 6 5C-0.5 9 1.5 34 1 54C0.6 80 2 92 9 96.5C26 101 72 100 91 97C100 94 99 74 99 49C99 20 99.5 9 93 4.5C81 -0.5 50 1 27 6" />
    </svg>
  );
}

export function skillCount({ have, missing }: Match): string {
  const total = have.length + missing.length;
  return total ? `${have.length} of ${total} skills` : 'no skills listed';
}

export default function JobAd({ match, stage, href }: { match: Match; stage?: Stage; href?: string }) {
  const { job } = match;
  const content = (
    <>
      {match.top && <PenCircle />}
      <h2>{job.title}</h2>
      <p className="where">{job.company}, {job.location}</p>
      <p>{formatSalary(job.salary)}</p>
      <p className="about soft">{job.description}</p>
      <p className="fit"><strong>{match.score}% fit</strong>, {skillCount(match)}</p>
      {stage && <span className="stage">{STAGE_NAMES[stage]}</span>}
    </>
  );
  return href ? <Link className="ad" data-top={match.top} href={href}>{content}</Link> : <article className="ad" data-top={match.top}>{content}</article>;
}
