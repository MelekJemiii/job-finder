import type { Application } from '@/types';

const escape = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** An interview for the person's own calendar, in local time, with an alarm the day before and one to leave. */
export function interviewIcs(card: Pick<Application, '_id' | 'title' | 'company' | 'location' | 'interviewAt'>, leaveMinutes: number, now = new Date()): string {
  const local = card.interviewAt.replace(/[-:]/g, '').padEnd(15, '0');
  const alarm = (min: number) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Interview', `TRIGGER:-PT${min}M`, 'END:VALARM'];
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Job Finder//Trips//EN', 'BEGIN:VEVENT',
    `UID:${card._id}@jobfinder`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${local}`, 'DURATION:PT1H',
    `SUMMARY:${escape(`Interview: ${card.title}${card.company ? `, ${card.company}` : ''}`)}`,
    ...(card.location ? [`LOCATION:${escape(card.location)}`] : []),
    ...alarm(1440), ...alarm(leaveMinutes + 10), 'END:VEVENT', 'END:VCALENDAR', '',
  ].map((l) => (l ? l.match(/.{1,60}/gu)!.join('\r\n ') : l)).join('\r\n');
}
