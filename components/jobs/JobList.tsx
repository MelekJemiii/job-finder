'use client';
import { useRouter } from 'next/navigation';
import JobCard from './JobCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { IJobWithScore } from '@/types/job';
import { IJobPlain } from '@/types/job';

interface JobListProps {
  jobs: IJobWithScore[] | IJobPlain[];
  loading?: boolean;
  emptyMessage?: string;
}

function isWithScore(j: IJobWithScore | IJobPlain): j is IJobWithScore {
  return 'matchScore' in j;
}

export default function JobList({ jobs, loading, emptyMessage = 'No jobs found' }: JobListProps) {
  const router = useRouter();

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 16 }}>
        {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!jobs.length) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 16 }}>
      {jobs.map((item) => {
        if (isWithScore(item)) {
          return (
            <JobCard
              key={item.job._id}
              job={item.job}
              matchScore={item.matchScore}
              matchedSkills={item.matchedSkills}
              isHighMatch={item.isHighMatch}
              onClick={() => router.push(`/dashboard/jobs/${item.job._id}`)}
            />
          );
        }
        return (
          <JobCard
            key={item._id}
            job={item}
            onClick={() => router.push(`/dashboard/jobs/${item._id}`)}
          />
        );
      })}
    </div>
  );
}