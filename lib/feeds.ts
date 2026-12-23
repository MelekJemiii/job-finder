import { htmlToText, levelOf, toJob, type RemotiveJob } from './remotive';
import { findSkills } from './skills';

export interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags?: string[];
  location: string;
}

export function fromArbeitnow(item: ArbeitnowJob) {
  const description = htmlToText(item.description).slice(0, 6000);
  const found = findSkills(`${item.title}\n${(item.tags ?? []).join('\n')}\n${description}`);
  return {
    title: item.title.slice(0, 120),
    company: item.company_name.slice(0, 120),
    description,
    requiredSkills: found.slice(0, 10),
    location: item.remote ? ['Remote', item.location].filter(Boolean).join(', ') : item.location || 'Germany',
    salary: { min: 0, max: 0, currency: 'EUR' },
    experienceLevel: levelOf(item.title),
    isActive: true,
    url: /^https:\/\//.test(item.url) ? item.url : '',
  };
}

/** Free job feeds. Both ask for a link back to the ad, so `url` is always kept and shown. */
export const FEEDS = {
  remotive: { name: 'Remotive', url: 'https://remotive.com/api/remote-jobs?category=software-dev&limit=50', read: (data: { jobs: RemotiveJob[] }) => data.jobs.map(toJob) },
  arbeitnow: { name: 'Arbeitnow', url: 'https://www.arbeitnow.com/api/job-board-api', read: (data: { data: ArbeitnowJob[] }) => data.data.map(fromArbeitnow).filter((j) => j.requiredSkills.length >= 2) },
} as const;
export type Feed = keyof typeof FEEDS;

export const sourceOf = (url: string) => Object.values(FEEDS).find((f) => new RegExp(`^https://(www\\.)?${f.name}\\.com/`, 'i').test(url))?.name;
