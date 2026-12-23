'use client';
import { useState } from 'react';
import { api, messageOf } from '@/lib/client';
import { findSkills } from '@/lib/skills';
import { jobSchema } from '@/lib/validations';
import { LEVELS, type Job } from '@/types';
import SkillsInput from './SkillsInput';

export default function JobForm({ job, onSaved, onCancel }: { job: Job | null; onSaved: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    title: job?.title ?? '',
    company: job?.company ?? '',
    description: job?.description ?? '',
    location: job?.location ?? '',
    min: String(job?.salary.min || ''),
    max: String(job?.salary.max || ''),
    currency: job?.salary.currency ?? 'EUR',
    experienceLevel: job?.experienceLevel ?? 'Any',
    requiredSkills: job?.requiredSkills ?? [],
    isActive: job?.isActive ?? true,
    url: job?.url ?? '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { min, max, currency, ...rest } = form;
    const parsed = jobSchema.safeParse({ ...rest, salary: { min: Number(min), max: Number(max), currency } });
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setBusy(true);
    try {
      await (job ? api(`jobs/${job._id}`, 'PATCH', parsed.data) : api('jobs', 'POST', parsed.data));
      onSaved();
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h2>{job ? 'Edit the ad' : 'Add an ad'}</h2>
      <div className="two">
        <label className="field">Job title<input className="input" name="title" value={form.title} onChange={set} required /></label>
        <label className="field">Company<input className="input" name="company" value={form.company} onChange={set} required /></label>
        <label className="field">Place<input className="input" name="location" value={form.location} onChange={set} required /></label>
        <label className="field">Level<select className="input" name="experienceLevel" value={form.experienceLevel} onChange={set}>{['Any', ...LEVELS].map((l) => <option key={l}>{l}</option>)}</select></label>
      </div>
      <label className="field">Description<textarea className="input" name="description" rows={6} value={form.description} onChange={set} required /></label>
      <SkillsInput label="Skills asked for" value={form.requiredSkills} onChange={(requiredSkills) => setForm((f) => ({ ...f, requiredSkills }))} />
      <button type="button" className="btn btn-small" style={{ justifySelf: 'start' }} disabled={!form.description} onClick={() => setForm({ ...form, requiredSkills: [...new Set([...form.requiredSkills, ...findSkills(`${form.title} ${form.description}`)])] })}>Find skills in the description</button>
      <div className="three">
        <label className="field">Lowest salary<input className="input" name="min" type="number" min={0} value={form.min} onChange={set} /></label>
        <label className="field">Highest salary<input className="input" name="max" type="number" min={0} value={form.max} onChange={set} /></label>
        <label className="field">Currency<select className="input" name="currency" value={form.currency} onChange={set}>{['EUR', 'USD', 'GBP', 'TND'].map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <label className="field">Link to the ad<input className="input" name="url" type="url" placeholder="https://" value={form.url} onChange={set} /></label>
      <label className="row"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Open to applications</label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button className="btn btn-main" disabled={busy}>Save ad</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
