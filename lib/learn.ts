import type { Match } from '@/types';
import { matchSkills, TOP_MATCH, WEIGHTS } from './matcher';
import { fieldOf } from './skills';

export interface Lesson {
  skill: string;
  /** Jobs that would start boarding with this one skill. */
  opens: number;
  /** Open jobs that ask for it. */
  asked: number;
  /** Something the person knows that makes it easier. */
  like?: string;
}

/** The skills that would open the most jobs, one at a time. */
export function nextSkills(mine: string[], matches: Match[], count = 4): Lesson[] {
  const lessons = new Map<string, Lesson>();
  for (const m of matches) {
    const total = m.have.length + m.near.length + m.missing.length;
    const add = (skill: string, half: boolean, like?: string) => {
      const lesson = lessons.get(skill) ?? { skill, opens: 0, asked: 0, like };
      lesson.asked++;
      if (!m.top && m.score + (WEIGHTS.skills / total) * (half ? 0.5 : 1) >= TOP_MATCH) lesson.opens++;
      lessons.set(skill, lesson);
    };
    m.near.forEach((n) => add(n.skill, true, n.by));
    m.missing.forEach((s) => add(s, false));
  }
  const fields = new Set(mine.map(fieldOf));
  return [...lessons.values()]
    .filter((l) => l.opens > 0 && !matchSkills(mine, [l.skill]).have.length)
    // Between two that open as many jobs, the one closest to what the person does comes first.
    .sort((a, b) => b.opens - a.opens || Number(Boolean(b.like)) - Number(Boolean(a.like)) || Number(fields.has(fieldOf(b.skill))) - Number(fields.has(fieldOf(a.skill))) || b.asked - a.asked)
    .slice(0, count);
}
