import nodemailer from 'nodemailer';
import { IJobWithScore } from '@/types/job';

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
      <h3 style="color:#3d8bff;margin:0 0 4px">${job.title} at ${job.company}</h3>
      <p style="color:#8892a4;margin:0 0 8px">${job.location} · ${job.salary.currency} ${job.salary.min / 1000}k–${job.salary.max / 1000}k</p>
      <p style="margin:0">Match Score: <strong style="color:#22c55e">${matchScore}%</strong></p>
      <p style="color:#8892a4;margin:4px 0 0">Skills matched: ${matchedSkills.join(', ')}</p>
    </div>`
    )
    .join('');

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `You have ${matches.length} high-match jobs waiting — JobFinder`,
    html: `
      <div style="background:#0a0c10;padding:32px;font-family:sans-serif;color:#e8eaf0;">
        <h1 style="color:#3d8bff">Hi ${name}, your top job matches are here!</h1>
        <p style="color:#8892a4">These jobs match your profile at 70% or above:</p>
        ${jobRows}
        <p style="color:#4a5568;margin-top:24px;font-size:12px">JobFinder AI</p>
      </div>`,
  });
}