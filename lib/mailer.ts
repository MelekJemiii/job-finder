import nodemailer from 'nodemailer';
import { IJobWithScore } from '@/types/job';
import { MATCH_THRESHOLD } from '@/utils/constants';
import { formatSalary } from '@/utils/formatters';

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

export async function sendJobAlertEmail(
  to: string,
  name: string,
  matches: IJobWithScore[]
): Promise<void> {
  const jobRows = matches
    .map(
      ({ job, matchScore, matchedSkills }) => `
    <div style="border:1px solid #1e2229;border-radius:8px;padding:16px;margin-bottom:12px;background:#111318;">
      <h3 style="color:#3d8bff;margin:0 0 4px">${escapeHtml(job.title)} at ${escapeHtml(job.company)}</h3>
      <p style="color:#8892a4;margin:0 0 8px">${escapeHtml(job.location)} · ${escapeHtml(formatSalary(job.salary.min, job.salary.max, job.salary.currency))}</p>
      <p style="margin:0">Match Score: <strong style="color:#22c55e">${matchScore}%</strong></p>
      <p style="color:#8892a4;margin:4px 0 0">Skills matched: ${escapeHtml(matchedSkills.join(', '))}</p>
    </div>`
    )
    .join('');

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `You have ${matches.length} high-match jobs waiting — JobFinder`,
    html: `
      <div style="background:#0a0c10;padding:32px;font-family:sans-serif;color:#e8eaf0;">
        <h1 style="color:#3d8bff">Hi ${escapeHtml(name)}, your top job matches are here!</h1>
        <p style="color:#8892a4">These jobs match your profile at ${MATCH_THRESHOLD}% or above:</p>
        ${jobRows}
        <p style="color:#4a5568;margin-top:24px;font-size:12px">JobFinder AI</p>
      </div>`,
  });
}
