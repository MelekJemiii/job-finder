'use client';
import { useEffect, useState } from 'react';
import ProfileForm from '@/components/profile/ProfileForm';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { IUserPublic } from '@/types/user';
import { ProfileInput } from '@/lib/validations';

export default function ProfilePage() {
  const [user, setUser] = useState<IUserPublic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me').then(async (res) => {
      const { data } = await res.json();
      setUser(data);
    }).finally(() => setLoading(false));
  }, []);

  const onSave = async (data: ProfileInput) => {
    if (!user) return;
    const res = await fetch(`/api/users/${user._id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (result.data) setUser(result.data);
  };

  if (loading) return <SkeletonCard />;
  if (!user) return <p>Failed to load profile</p>;

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>My Profile</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>Update your skills and preferences to improve job matches</p>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 32, maxWidth: 600 }}>
        <ProfileForm user={user} onSave={onSave} />
      </div>
    </div>
  );
}