// Letters, questions, feedback and reminders without AI. Everything comes from the passport and the ad.
import type { Profile } from '@/types';
import type { AdText, Feedback, InterviewQuestion } from './assistant';
import { matchSkills } from './matcher';
import { resumeLines } from './search';
import { findSkills } from './skills';

/** A year or a phone number is not a result. */
const hasResult = (text: string) => /\d/.test(text.replace(/\b(19|20)\d{2}\b/g, '').replace(/\+?\d[\d\s().-]{7,}\d/g, ''));
const and = (items: string[]) => (items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

export function bestLines(resume: string, wanted: string[], count = 2): string[] {
  const names = wanted.flatMap((s) => findSkills(s));
  return resumeLines(resume)
    .filter((l) => !/@|^skills?\b|^comp[ée]tences\b/i.test(l))
    .map((l) => ({ text: l.replace(/^\s*[•●▪*–-]\s*/, '').replace(/[.;]+$/, ''), points: findSkills(l).filter((s) => names.includes(s)).length * 2 + (hasResult(l) ? 2 : 0) }))
    .filter((l) => l.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, count)
    .map((l) => l.text);
}

export function plainLetter(person: Pick<Profile, 'name' | 'skills' | 'resume'>, ad: AdText): string {
  const { have } = matchSkills(person.skills, ad.requiredSkills);
  const proof = bestLines(person.resume, ad.requiredSkills);
  return [
    'Hello,',
    `I would like to apply for the ${ad.title} position${ad.company ? ` at ${ad.company}` : ''}.`,
    have.length ? `You ask for ${and(have.slice(0, 5))}, which I use in my work.` : '',
    proof.length ? `${proof.length === 1 ? 'One example' : 'Two examples'} from my experience:\n${proof.map((p) => `- ${p}`).join('\n')}` : '',
    `[Say in one sentence why you want to work ${ad.company ? `at ${ad.company}` : 'there'}.]`,
    'I would be glad to tell you more. When would suit you for a short call?',
    `Best regards,\n${person.name}`,
  ].filter(Boolean).join('\n\n');
}

export function plainQuestions(person: Pick<Profile, 'skills' | 'resume'>, ad: AdText): InterviewQuestion[] {
  const { have, missing } = matchSkills(person.skills, ad.requiredSkills);
  const [best] = bestLines(person.resume, ad.requiredSkills, 1);
  return [
    best && { question: `Your resume says: "${best}". How did you do it?`, tip: 'Say where you started, what you did yourself, and the result at the end.' },
    missing[0] && { question: `This job uses ${missing[0]}, and I don’t see it in your resume. How would you handle that?`, tip: 'Say it plainly, then name the closest thing you have done and how you would learn the rest.' },
    have[0] && { question: `Tell me about a problem you solved with ${have[0]}.`, tip: 'Choose one problem. Spend most of your time on what you decided and why.' },
    { question: `What do you know about ${ad.company || 'us'}, and what would you ask us?`, tip: 'Read their website for ten minutes. Prepare two questions about the work, not the holidays.' },
    { question: 'Tell me about a time a project went wrong.', tip: 'Take a real one. Say what you learned and what you do differently now.' },
    { question: 'Why this job, and why now?', tip: 'Link one thing in the ad to one thing you want to do more of.' },
  ].filter((q): q is InterviewQuestion => Boolean(q)).slice(0, 5);
}

/** `ok` opens the next gate: an answer that is long enough and says what the person did. */
export function plainFeedback(answer: string): Feedback {
  const words = answer.trim().split(/\s+/).length;
  const own = /\b(I|je|j['’]ai)\b/i.test(answer);
  const figure = hasResult(answer);
  return {
    ok: words >= 30 && own,
    keep: figure ? 'You give a figure. People remember it.' : own ? 'You say what you did yourself.' : 'It is easy to follow.',
    improve:
      words < 30 ? 'Say more. Give the situation, what you did, and how it ended.'
      : !own ? 'Say "I", not "we". They want to know your part.'
      : words > 260 ? 'Cut it. Aim for about a minute and a half, and keep the result.'
      : !figure ? 'Finish with a result: how many, how much, or how fast.'
      : 'Repeat the result at the end, so that they leave with it.',
  };
}

export const reminder = (name: string, title: string, days: number) => ({
  subject: `My application: ${title}`,
  body: `Hello,\n\nI applied for the ${title} position ${days} days ago and I am still very interested. Do you know when you will decide on the next step?\n\nI can send you anything else you need.\n\nThank you, and best regards,\n${name}`,
});
