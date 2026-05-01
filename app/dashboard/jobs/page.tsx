'use client';
import { useEffect, useState, useCallback } from 'react';
import JobList from '@/components/jobs/JobList';
import JobFilter from '@/components/jobs/JobFilter';
import { IJobPlain } from '@/types/job';

interface FilterState {
  search: string;
  location: string;
  experienceLevel: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<IJobPlain[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({ search: '', location: '', experienceLevel: '' });

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.location) params.set('location', filters.location);
    if (filters.experienceLevel) params.set('experienceLevel', filters.experienceLevel);
    const res = await fetch(`/api/jobs?${params}`);
    const { data } = await res.json();
    setJobs(data || []);
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Browse Jobs</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
        {loading ? 'Loading…' : `${jobs.length} jobs available`}
      </p>
      <JobFilter filters={filters} onChange={setFilters} />
      <JobList jobs={jobs} loading={loading} />
    </div>
  );
}