'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReadResume } from '@/lib/assistant';
import { api, messageOf } from '@/lib/client';
import { LEVELS, type Level, type Profile } from '@/types';
import SkillsInput from './SkillsInput';

export default function ProfileForm({ person }: { person: Profile }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: person.name, skills: person.skills, experienceLevel: person.experienceLevel, preferredLocation: person.preferredLocation, resume: person.resume });
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  const run = async (label: string, work: () => Promise<string>) => {
    setBusy(label);
    setDone('');
    setError('');
    try {
      setDone(await work());
    } catch (e) {
      setError(messageOf(e));
    }
    setBusy('');
  };

  const read = () =>
    run('Reading your resume…', async () => {
      const { result } = await api<{ result: ReadResume }>('assistant', 'POST', { task: 'resume', resume: form.resume });
      const known = new Set(form.skills.map((s) => s.toLowerCase()));
      const fresh = result.skills.filter((s) => !known.has(s.toLowerCase()));
      setForm((f) => ({ ...f, skills: [...f.skills, ...fresh].slice(0, 60), experienceLevel: result.experienceLevel ?? f.experienceLevel, preferredLocation: f.preferredLocation || result.preferredLocation }));
      return `Found ${fresh.length} new ${fresh.length === 1 ? 'skill' : 'skills'}. Check them, then save.`;
    });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run('Saving…', async () => {
      await api('profile', 'PATCH', form);
      router.refresh();
      return 'Profile saved.';
    });
  };

  return (
    <form onSubmit={save}>
      <div className="page-head"><h1>Your profile</h1></div>
      <div className="detail">
        <div className="stack">
          <label className="field">
            Your resume, as text
            <textarea className="input" rows={20} value={form.resume} maxLength={20_000} placeholder="Paste it here. The app finds your skills, level and city, and the AI uses it for your letters." onChange={(e) => setForm({ ...form, resume: e.target.value })} />
          </label>
          <div className="row"><button type="button" className="btn" disabled={!!busy || form.resume.trim().length < 80} onClick={read}>Fill in my profile from this</button></div>
        </div>
        <div className="stack">
          <label className="field">Name<input className="input" value={form.name} required minLength={2} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <div className="two">
            <label className="field">
              Level
              <select className="input" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value as Level })}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label className="field">City<input className="input" value={form.preferredLocation} maxLength={80} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} /></label>
          </div>
          <SkillsInput label="Skills" value={form.skills} onChange={(skills) => setForm((f) => ({ ...f, skills }))} />
          {busy && <p role="status">{busy}</p>}
          {done && <p role="status">{done}</p>}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="row"><button className="btn btn-main" disabled={!!busy}>Save profile</button></div>
        </div>
      </div>
    </form>
  );
}
