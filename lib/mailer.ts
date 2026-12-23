import nodemailer from 'nodemailer';
import type { Match } from '@/types';
import { formatSalary } from './format';
import { TOP_MATCH } from './matcher';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendTopMatches(to: string, name: string, matches: Match[]): Promise<void> {
  const ads = matches
    .map(
      ({ job, score, have }) => `
      <div style="border-top:1px solid #0e2f52;padding:14px 0">
        <h2 style="margin:0;font-size:18px">${escapeHtml(job.title)}</h2>
        <p style="margin:2px 0">${escapeHtml(job.company)}, ${escapeHtml(job.location)}. ${escapeHtml(formatSalary(job.salary))}</p>
        <p style="margin:2px 0;color:#0e2f52"><strong>${score}% fit</strong>: ${escapeHtml(have.join(', '))}</p>
      </div>`
    )
    .join('');

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `${matches.length === 1 ? 'A' : matches.length} new ${matches.length === 1 ? 'job that fits' : 'jobs that fit'} you`,
    html: `
      <div style="max-width:560px;font-family:Arial,sans-serif;color:#0e2f52">
        <h1 style="background:#0e2f52;color:#ffd23e;padding:16px;font-size:22px">Job Finder</h1>
        <p>Hello ${escapeHtml(name)}, these jobs fit your profile at ${TOP_MATCH}% or more.</p>
        ${ads}
      </div>`,
  });
}
