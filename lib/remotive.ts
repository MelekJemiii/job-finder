import { findSkills } from './skills';

export interface RemotiveJob {
  url: string;
  title: string;
  company_name: string;
  description: string;
  tags?: string[];
  candidate_required_location?: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", '#x27': "'", rsquo: '’', ndash: '–', mdash: '—' };

/** `[^<>]` and not `[^>]`: a page with a million "<" must not keep the server busy. */
export function htmlToText(html: string): string {
  return html
    .replace(/<li[^<>]*>/gi, '\n- ')
    .replace(/<(?:br|\/p|\/div|\/h\d|\/ul|\/ol)[^<>]*>/gi, '\n')
    .replace(/<[^<>]*>/g, '')
    .replace(/&([a-z]+|#\w+);/gi, (all, name: string) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

export const levelOf = (title: string) => (/\b(senior|sr|lead|staff|principal|head of)\b/i.test(title) ? 'Senior' : /\b(junior|jr|intern|internship|graduate|working student|werkstudent|praktikum|trainee|stage)\b/i.test(title) ? 'Junior' : 'Any');

/** Remotive's terms ask for a link back to the offer, so `url` is always kept. */
export function toJob(item: RemotiveJob) {
  const description = htmlToText(item.description).slice(0, 6000);
  const tags = item.tags ?? [];
  const found = findSkills(`${item.title}\n${tags.join('\n')}\n${description}`);
  const place = item.candidate_required_location;
  return {
    title: item.title,
    company: item.company_name,
    description,
    requiredSkills: (found.length >= 2 ? found : [...found, ...tags]).slice(0, 10),
    location: place ? `Remote, ${place}` : 'Remote',
    salary: { min: 0, max: 0, currency: 'USD' },
    experienceLevel: levelOf(item.title),
    isActive: true,
    url: /^https?:\/\//.test(item.url) ? item.url : '',
  };
}
