'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import SkillsInput from '@/components/profile/SkillsInput';
import { useToast } from '@/components/Toast';
import { EXPERIENCE_LEVELS, LOCATIONS } from '@/utils/constants';
import Link from 'next/link';

const selectStyle: React.CSSProperties = {
  padding: '10px 14px', background: 'var(--bg-input)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', outline: 'none', width: '100%',
};

export default function RegisterForm() {
  const [form, setForm] = useState({ name: '', email: '', password: '', skills: [] as string[], experienceLevel: 'Junior', preferredLocation: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || 'Registration failed', 'error'); return; }
      toast('Account created!', 'success');
      router.push('/dashboard');
    } catch {
      toast('Network error', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Skills</label>
        <SkillsInput value={form.skills} onChange={(skills) => setForm({ ...form, skills })} />
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Experience Level</label>
        <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })} style={selectStyle}>
          {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Preferred Location</label>
        <select value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} style={selectStyle}>
          <option value="">Any</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <Button type="submit" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>Create Account</Button>
      <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
        Have account? <Link href="/login" style={{ color: 'var(--accent)' }}>Sign in</Link>
      </p>
    </form>
  );
}