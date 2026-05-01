'use client';
import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import SkillsInput from './SkillsInput';
import { useToast } from '@/components/Toast';
import { profileSchema, ProfileInput } from '@/lib/validations';
import { IUserPublic } from '@/types/user';
import { EXPERIENCE_LEVELS, LOCATIONS } from '@/utils/constants';

interface ProfileFormProps {
  user: IUserPublic;
  onSave: (data: ProfileInput) => Promise<void>;
}

const selectStyle: React.CSSProperties = {
  padding: '10px 14px', background: 'var(--bg-input)', border: '1px solid var(--border)',
  borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', outline: 'none', width: '100%',
};

export default function ProfileForm({ user, onSave }: ProfileFormProps) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: user.name,
    skills: user.skills,
    experienceLevel: user.experienceLevel,
    preferredLocation: user.preferredLocation,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) { toast('Invalid form data', 'error'); return; }
    setLoading(true);
    try {
      await onSave(parsed.data);
      toast('Profile updated!', 'success');
    } catch {
      toast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 560 }}>
      <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Skills</label>
        <SkillsInput value={form.skills} onChange={(skills) => setForm({ ...form, skills })} />
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Experience Level</label>
        <select value={form.experienceLevel} onChange={(e) => setForm({ ...form, experienceLevel: e.target.value as IUserPublic['experienceLevel'] })} style={selectStyle}>
          {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div>
        <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Preferred Location</label>
        <select value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} style={selectStyle}>
          <option value="">Any Location</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <Button type="submit" loading={loading}>Save Profile</Button>
    </form>
  );
}