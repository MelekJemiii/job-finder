'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { formatSalary, formatDate } from '@/utils/formatters';
import { IJobPlain } from '@/types/job';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<IJobPlain | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/jobs/${id}`).then(async (res) => {
      const { data } = await res.json();
      setJob(data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ maxWidth: 700 }}><SkeletonCard /></div>;
  if (!job) return <div style={{ textAlign: 'center', padding: 80 }}><h2>Job not found</h2><Button onClick={() => router.back()} variant="ghost">← Go back</Button></div>;

  return (
    <div style={{ maxWidth: 700 }}>
      <Button variant="ghost" onClick={() => router.back()} style={{ marginBottom: 20 }}>← Back</Button>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 32 }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>{job.title}</h1>
          <p style={{ color: 'var(--accent)', fontSize: 16, fontWeight: 500, marginBottom: 12 }}>{job.company}</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>📍 {job.location}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>💰 {formatSalary(job.salary.min, job.salary.max, job.salary.currency)}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>📅 {formatDate(job.createdAt)}</span>
          </div>
          <Badge variant="default">{job.experienceLevel}</Badge>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Description</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{job.description}</p>
        </div>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Required Skills</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {job.requiredSkills.map((s) => (
              <span key={s} style={{ padding: '5px 12px', borderRadius: 100, fontSize: 13, background: 'rgba(61,139,255,0.08)', color: 'var(--accent)', border: '1px solid rgba(61,139,255,0.2)' }}>{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}