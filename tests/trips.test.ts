import { describe, expect, it } from 'vitest';
import { interviewIcs } from '@/lib/calendar';
import { isPublic } from '@/lib/fetch-page';
import { matchJob, statusOf } from '@/lib/matcher';
import { bestLines, plainFeedback, plainLetter, plainQuestions, reminder } from '@/lib/prepare';
import { readAd } from '@/lib/read-ad';
import { comparePay } from '@/lib/salary';
import { distance, leaveAt, minutes, showTrip, trip } from '@/lib/travel';
import type { Job } from '@/types';

const LYON = { lat: 45.7597, lng: 4.8422 };
const PARIS = { lat: 48.8566, lng: 2.3522 };
const job = (over: Partial<Job> = {}): Job => ({ _id: 'a', title: 'Web developer', company: 'City Library', description: '', requiredSkills: ['React', 'SQL'], location: 'Lyon 3', salary: { min: 40000, max: 50000, currency: 'EUR' }, experienceLevel: 'Any', isActive: true, url: '', point: { lat: 45.76, lng: 4.86 }, createdAt: '', ...over });
const RESUME = 'Alex Sample\nalex@example.com\n• Built a booking platform in React for 40 libraries\n• Wrote reports\nSkills: React, SQL';
const person = { name: 'Alex Sample', skills: ['React'], experienceLevel: 'Mid' as const, preferredLocation: 'Lyon', resume: RESUME, point: LYON, maxTrip: 30 };

describe('trips', () => {
  it('measures a known distance', () => expect(distance(LYON, PARIS)).toBeCloseTo(392, -1));
  it('takes the quickest way without a car', () => expect(trip(LYON, PARIS)).toBe(minutes(LYON, PARIS, 'transit')));
  it('writes a time the way people do', () => expect([showTrip(24), showTrip(65), showTrip(400)]).toEqual(['24 min', '1 h 05', 'Far']));
  it('leaves ten minutes early, even past midnight', () => expect([leaveAt('2026-12-29T14:00', 30), leaveAt('2026-12-29T00:15', 30)]).toEqual(['13:20', '23:35']));
  it('counts a near town by its trip and not its name', () => {
    expect(matchJob(person, job({ location: 'Villeurbanne' })).placeOk).toBe(true);
    expect(matchJob(person, job({ location: 'Lyon Street, Paris', point: PARIS })).placeOk).toBe(false);
  });
  it('says what is missing', () => expect(statusOf(matchJob(person, job()))).toBe('1 skill short'));
});

describe('interview in the calendar', () => {
  const ics = interviewIcs({ _id: '1', title: 'Web dev; senior', company: 'City, Library', location: 'Lyon', interviewAt: '2026-12-29T14:00' }, 30, new Date('2026-12-23T07:00:00Z'));
  it('keeps the local time and escapes the text', () => {
    expect(ics).toContain('DTSTART:20261229T140000');
    expect(ics.replace(/\r\n /g, '')).toContain('SUMMARY:Interview: Web dev\\; senior\\, City\\, Library');
    expect(ics).toContain('TRIGGER:-PT40M');
  });
  it('has no line over 75 characters', () => expect(ics.split('\r\n').every((l) => l.length <= 75)).toBe(true));
});

describe('ads on other sites', () => {
  it('reads the data for search engines', () => {
    const data = { '@graph': [{ '@type': 'JobPosting', title: 'Cook', hiringOrganization: { name: 'Bistro' }, description: '<p>Make soup</p>', jobLocation: { address: { addressLocality: 'Tunis' } } }] };
    expect(readAd(`<script type="application/ld+json">${JSON.stringify(data)}</script>`)).toMatchObject({ title: 'Cook', company: 'Bistro', location: 'Tunis', description: 'Make soup' });
  });
  it('returns nothing for an empty page', () => expect(readAd('<html></html>')).toBeNull());
  it('never opens addresses inside the network', () => {
    for (const ip of ['127.0.0.1', '10.0.0.8', '169.254.169.254', '192.168.1.1', '172.20.0.1', '::1', '::ffff:127.0.0.1', 'fd00::1', '0.0.0.0']) expect(isPublic(ip), ip).toBe(false);
    expect(isPublic('93.184.216.34')).toBe(true);
  });
});

describe('without AI', () => {
  it('picks the line with the skill and the result', () => expect(bestLines(RESUME, ['React'])[0]).toBe('Built a booking platform in React for 40 libraries'));
  it('writes a letter with facts from the resume only', () => {
    const letter = plainLetter(person, job());
    expect(letter).toContain('You ask for React, which');
    expect(letter).toContain('for 40 libraries');
    expect(letter).not.toContain('SQL');
  });
  it('asks about the resume and about what is missing', () => {
    const text = plainQuestions(person, job()).map((q) => q.question).join(' ');
    expect(text).toContain('40 libraries');
    expect(text).toContain('This job uses SQL');
  });
  it('opens the gate only for a full answer about yourself', () => {
    expect(plainFeedback('We did it.').ok).toBe(false);
    expect(plainFeedback(`I ${'measured the page and fixed the slow part '.repeat(5)} and it took 2 seconds less.`).ok).toBe(true);
  });
  it('names the job in the reminder', () => expect(reminder('Alex', 'Web developer', 9).body).toContain('Web developer position 9 days ago'));
});

describe('salary', () => {
  const others = [job({ _id: 'b', salary: { min: 30000, max: 60000, currency: 'EUR' } }), job({ _id: 'c', salary: { min: 90000, max: 99000, currency: 'USD' } })];
  it('compares only the same currency, on one scale', () => {
    const rows = comparePay(job(), others);
    expect(rows.map((r) => r.id)).toEqual(['a', 'b']);
    expect(rows[1]).toMatchObject({ left: 0, width: 100 });
  });
  it('shows nothing when the ad has no salary', () => expect(comparePay(job({ salary: { min: 0, max: 0, currency: 'EUR' } }), others)).toEqual([]));
});
