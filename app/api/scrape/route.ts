import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import Job from '@/models/Job';

interface RemotiveJob {
  title: string;
  company_name: string;
  description: string;
  tags: string[];
  candidate_required_location: string;
}

interface RemotiveResponse {
  jobs: RemotiveJob[];
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

export async function POST() {
  try {
    const payload = await getAuthUser();
    if (payload?.role !== 'admin') {
      return NextResponse.json({ data: null, error: 'Forbidden', message: 'Forbidden' }, { status: 403 });
    }

    const res = await fetch('https://remotive.com/api/remote-jobs');
    if (!res.ok) throw new Error('Failed to fetch from Remotive');
    const data: RemotiveResponse = await res.json();

    await connectDB();
    let upserted = 0;

    for (const item of data.jobs.slice(0, 50)) {
      const jobData = {
        title: item.title,
        company: item.company_name,
        description: stripHtml(item.description).slice(0, 2000),
        requiredSkills: item.tags || [],
        location: item.candidate_required_location || 'Remote',
        salary: { min: 0, max: 0, currency: 'USD' }, // shown as "Salary not listed"
        experienceLevel: 'Any' as const,
        isActive: true,
      };
      await Job.findOneAndUpdate(
        { title: item.title, company: item.company_name },
        jobData,
        { upsert: true }
      );
      upserted++;
    }

    return NextResponse.json({ data: { upserted }, error: null, message: `Scraped ${upserted} jobs` });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ data: null, error: message, message: 'Scrape failed' }, { status: 500 });
  }
}
