'use client';
import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import SkillsInput from '@/components/profile/SkillsInput';
import { jobSchema, JobInput } from '@/lib/validations';
import { IJobPlain } from '@/types/job';
import { JOB_EXPERIENCE_LEVELS, LOCATIONS } from '@/utils/constants';

interface JobFormProps {
  initial?: Partial<IJobPlain>;
  onSubmit: (data: JobInput) => Promise<void>;
  loading?: boolean;
}

const selectStyle: React.CSSProperties = {
  padding: '10px 14px', background: 'var(--bg-input)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', outline: 'none', width: '100%',
};

export default function JobForm({ initial, onSubmit, loading }: JobFormProps) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    company: initial?.company || '',
    description: initial?.description || '',
    location: initial?.location || '',
    salaryMin: initial?.salary?.min || 50000,
    salaryMax: initial?.salary?.max || 100000,
    experienceLevel: (initial?.experienceLevel || 'Any') as 'Junior' | 'Mid' | 'Senior' | 'Any',
    requiredSkills: initial?.requiredSkills || [],
    isActive: initial?.isActive ?? true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      company: form.company,
      description: form.description,
      location: form.location,
      requiredSkills: form.requiredSkills,
      salary: { min: Number(form.salaryMin), max: Number(form.salaryMax), currency: 'USD' },
      experienceLevel: form.experienceLevel,
      isActive: form.isActive,
    };
    const parsed = jobSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (typeof field === 'string') {
          errs[field] = issue.message;
        }
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    await onSubmit(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Input label="Job Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} />
      <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} error={errors.company} />
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Description</label>
        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4}
          style={{ ...selectStyle, resize: 'vertical' }} />
        {errors.description && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4 }}>{errors.description}</p>}
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Location</label>
        <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} style={selectStyle}>
          <option value="">Select location</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        {errors.location && <p style={{ color: 'var(--error)', fontSize: 12, marginTop: 4 }}>{errors.location}</p>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Input label="Min Salary (USD)" type="number" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: Number(e.target.value) })} error={errors.salary} />
        <Input label="Max Salary (USD)" type="number" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: Number(e.target.value) })} />
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Experience Level</label>
        <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value as 'Junior' | 'Mid' | 'Senior' | 'Any' })} style={selectStyle}>
          {JOB_EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Required Skills</label>
        <SkillsInput value={form.requiredSkills} onChange={(skills) => setForm({ ...form, requiredSkills: skills })} />
      </div>
      <Button type="submit" loading={loading} style={{ marginTop: 8 }}>
        {initial ? 'Update Job' : 'Create Job'}
      </Button>
    </form>
  );
}