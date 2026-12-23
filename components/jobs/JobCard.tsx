'use client';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import MatchScoreBar from '@/components/match/MatchScoreBar';
import { formatSalary, truncate } from '@/utils/formatters';
import { IJobPlain } from '@/types/job';

interface JobCardProps {
  job: IJobPlain;
  matchScore?: number;
  matchedSkills?: string[];
  isHighMatch?: boolean;
  onClick?: () => void;
}

export default function JobCard({ job, matchScore, matchedSkills, isHighMatch, onClick }: JobCardProps) {
  return (
    <Card
      hover
      onClick={onClick}
      // `border` and not `borderColor: undefined`, which would erase the card's own border colour
      style={isHighMatch ? { boxShadow: '0 0 0 1px var(--accent), 0 0 20px rgba(61,139,255,0.15)', border: '1px solid var(--accent)' } : undefined}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{job.title}</h3>
            {isHighMatch && <Badge variant="info">Top Match</Badge>}
          </div>
          <p style={{ color: 'var(--accent)', fontSize: 14, fontWeight: 500, margin: '0 0 8px' }}>{job.company}</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {job.location}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>💰 {formatSalary(job.salary.min, job.salary.max, job.salary.currency)}</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>{truncate(job.description, 100)}</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge variant="default">{job.experienceLevel}</Badge>
            {matchedSkills?.map((s) => (
              <span key={s} style={{ padding: '3px 8px', borderRadius: 100, fontSize: 11, background: 'rgba(61,139,255,0.12)', color: 'var(--accent)', border: '1px solid rgba(61,139,255,0.2)' }}>{s}</span>
            ))}
          </div>
        </div>
        {matchScore !== undefined && (
          <div style={{ flexShrink: 0 }}>
            <MatchScoreBar score={matchScore} size="sm" />
          </div>
        )}
      </div>
    </Card>
  );
}
