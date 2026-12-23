'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import JobForm from '@/components/jobs/JobForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useToast } from '@/components/Toast';
import { IJobPlain } from '@/types/job';
import { JobInput } from '@/lib/validations';
import { formatSalary } from '@/utils/formatters';

export default function AdminPage() {
  const [jobs, setJobs] = useState<IJobPlain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState<IJobPlain | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const router = useRouter();
  const [importing, setImporting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch('/api/auth/me').then(async (res) => {
      const { data } = await res.json();
      if (data?.role !== 'admin') router.push('/dashboard');
    });
    fetchJobs();
  }, [router]);

  const fetchJobs = async () => {
    const res = await fetch('/api/jobs?all=true');
    const { data } = await res.json();
    setJobs(data || []);
    setLoading(false);
  };

  const handleCreate = async (data: JobInput) => {
    setFormLoading(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) { toast('Failed to create job', 'error'); return; }
      toast('Job created!', 'success');
      setShowForm(false);
      fetchJobs();
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = async (data: JobInput) => {
    if (!editingJob) return;
    setFormLoading(true);
    try {
      const res = await fetch(`/api/jobs/${editingJob._id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) { toast('Failed to update', 'error'); return; }
      toast('Job updated!', 'success');
      setEditingJob(null);
      fetchJobs();
    } finally {
      setFormLoading(false);
    }
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await fetch('/api/scrape', { method: 'POST' });
      const { message, error } = await res.json();
      toast(error || message, error ? 'error' : 'success');
      fetchJobs();
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this job?')) return;
    await fetch(`/api/jobs/${id}`, { method: 'DELETE' });
    toast('Job deleted', 'success');
    fetchJobs();
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Admin Panel</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{jobs.length} total jobs</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={handleImport} loading={importing}>Import from Remotive</Button>
          <Button onClick={() => setShowForm(true)}>+ Create Job</Button>
        </div>
      </div>

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading…</p> : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
          {jobs.map((job, i) => (
            <div key={job._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderBottom: i < jobs.length - 1 ? '1px solid var(--border)' : 'none', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{job.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{job.company} · {job.location} · {formatSalary(job.salary.min, job.salary.max)}</div>
              </div>
              <Badge variant="default">{job.experienceLevel}</Badge>
              <Badge variant={job.isActive ? 'success' : 'danger'}>{job.isActive ? 'Active' : 'Inactive'}</Badge>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button size="sm" variant="secondary" onClick={() => setEditingJob(job)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(job._id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Create New Job" size="lg">
        <JobForm onSubmit={handleCreate} loading={formLoading} />
      </Modal>

      <Modal open={!!editingJob} onClose={() => setEditingJob(null)} title="Edit Job" size="lg">
        {editingJob && <JobForm initial={editingJob} onSubmit={handleEdit} loading={formLoading} />}
      </Modal>
    </div>
  );
}
