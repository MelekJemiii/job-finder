'use client';
import { LOCATIONS, JOB_EXPERIENCE_LEVELS } from '@/utils/constants';

interface FilterState {
  search: string;
  location: string;
  experienceLevel: string;
}

interface JobFilterProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const selectStyle: React.CSSProperties = {
  padding: '10px 14px', background: 'var(--bg-input)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', outline: 'none',
};

export default function JobFilter({ filters, onChange }: JobFilterProps) {
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
      <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
        <input
          placeholder="Search jobs, skills, companies..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          style={{ ...selectStyle, paddingLeft: 36, width: '100%' }}
        />
      </div>
      <select value={filters.location} onChange={(e) => onChange({ ...filters, location: e.target.value })} style={selectStyle}>
        <option value="">All Locations</option>
        {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
      <select value={filters.experienceLevel} onChange={(e) => onChange({ ...filters, experienceLevel: e.target.value })} style={selectStyle}>
        <option value="">All Levels</option>
        {JOB_EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
    </div>
  );
}