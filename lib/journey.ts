import type { Application } from '@/types';

export interface Journey {
  sent: number;
  answered: number;
  interviews: number;
  offers: number;
  /** Share of the sent ones that got an answer, or null when there are too few to say. */
  rate: number | null;
  /** Sent in the last seven days. */
  week: number;
}

/** What happened to the applications. An interview, an offer and a refusal all count as an answer. */
export function journeyOf(cards: Pick<Application, 'stage' | 'appliedAt'>[], now: number): Journey {
  const sent = cards.filter((c) => c.stage !== 'saved' && (c.appliedAt || c.stage !== 'rejected'));
  const answered = sent.filter((c) => c.stage !== 'applied').length;
  return {
    sent: sent.length,
    answered,
    interviews: sent.filter((c) => c.stage === 'interview' || c.stage === 'offer').length,
    offers: sent.filter((c) => c.stage === 'offer').length,
    rate: sent.length >= 5 ? Math.round((100 * answered) / sent.length) : null,
    week: sent.filter((c) => c.appliedAt && now - Date.parse(c.appliedAt) < 7 * 86_400_000).length,
  };
}
