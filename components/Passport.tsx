'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReadResume } from '@/lib/assistant';
import { api, messageOf } from '@/lib/client';
import { LEVELS, type Application, type Level, type Profile } from '@/types';
import Icon from './Icon';
import SkillsInput from './SkillsInput';
import { download } from './Trips';

const TRIPS = { 0: 'Any distance', 15: '15 minutes', 30: '30 minutes', 45: '45 minutes', 60: '1 hour', 90: '1 h 30' };

export default function Passport({ person, trips }: { person: Profile; trips: Application[] }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: person.name, skills: person.skills, experienceLevel: person.experienceLevel, preferredLocation: person.preferredLocation, resume: person.resume, maxTrip: person.maxTrip });
  const [password, setPassword] = useState('');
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
      const { found } = await api<{ found: boolean }>('profile', 'PATCH', form);
      router.refresh();
      return form.preferredLocation && !found ? 'Passport saved. We could not find this place on the map, so trip times stay unknown.' : 'Passport saved. The board is up to date.';
    });
  };

  const remove = (e: React.FormEvent) => {
    e.preventDefault();
    run('Deleting…', async () => {
      await api('profile', 'DELETE', { password });
      window.location.href = '/';
      return '';
    });
  };

  return (
    <>
      <div className="page-head"><h1>Your passport</h1></div>
      <form onSubmit={save} className="detail">
        <section className="passport">
          <div className="face" aria-hidden="true"><Icon name="user" size={76} /></div>
          <div className="stack">
            <label className="field">Name<input className="input" value={form.name} required minLength={2} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <div className="two">
              <label className="field">
                Level
                <select className="input" value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value as Level })}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
              </label>
              <label className="field">
                Longest trip
                <select className="input" value={form.maxTrip} onChange={(e) => setForm({ ...form, maxTrip: Number(e.target.value) })}>{Object.entries(TRIPS).map(([min, name]) => <option key={min} value={min}>{name}</option>)}</select>
              </label>
            </div>
            <label className="field">Home, city or address<input className="input" value={form.preferredLocation} maxLength={120} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} /></label>
          </div>
          <div className="wide"><SkillsInput label="Skills" value={form.skills} onChange={(skills) => setForm((f) => ({ ...f, skills }))} /></div>
          <div className="wide stack">
            {busy && <p role="status">{busy}</p>}
            {done && <p role="status">{done}</p>}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row"><button className="btn btn-main" disabled={!!busy}>Save my passport</button></div>
          </div>
        </section>
        <section className="stack">
          <label className="field">
            Your resume, as text
            <textarea className="input" rows={16} value={form.resume} maxLength={20_000} placeholder="Paste it here. It fills in your passport, and your letters and interview questions come from it." onChange={(e) => setForm({ ...form, resume: e.target.value })} />
          </label>
          <div className="row"><button type="button" className="btn" disabled={!!busy || form.resume.trim().length < 80} onClick={read}>Fill in my passport from this</button></div>
        </section>
      </form>
      <section className="box stack" style={{ marginTop: 34 }}>
        <h2>It is yours</h2>
        <div className="row"><button className="btn" onClick={() => download('my-job-finder-data.json', JSON.stringify({ passport: person, trips }, null, 2), 'application/json')}><Icon name="save" /> Download everything</button></div>
        <details>
          <summary style={{ cursor: 'pointer', minHeight: 44, display: 'list-item' }}>Change my password</summary>
          <form className="row" style={{ marginTop: 10, alignItems: 'end' }} onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; run('Changing it…', async () => { await api('auth/password', 'POST', Object.fromEntries(new FormData(form))); form.reset(); return 'Password changed. Your other devices are signed out.'; }); }}>
            <label className="field" style={{ flex: '0 1 280px' }}>Current password<input className="input" name="current" type="password" autoComplete="current-password" required /></label>
            <label className="field" style={{ flex: '0 1 280px' }}>New password<input className="input" name="next" type="password" autoComplete="new-password" minLength={8} required /></label>
            <button className="btn" style={{ minHeight: 50 }} disabled={!!busy}>Change it</button>
          </form>
        </details>
        <details>
          <summary style={{ cursor: 'pointer', minHeight: 44, display: 'list-item' }}>Delete my account</summary>
          <form className="row" onSubmit={remove} style={{ marginTop: 10, alignItems: 'end' }}>
            <label className="field" style={{ flex: '0 1 320px' }}>Your password<input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
            <button className="btn" style={{ minHeight: 50 }} disabled={!!busy}>Delete it, with every pass and letter</button>
          </form>
        </details>
      </section>
    </>
  );
}
