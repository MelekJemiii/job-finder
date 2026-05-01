'use client';
import { IUserPublic } from '@/types/user';
import Badge from '@/components/ui/Badge';

interface NavbarProps {
  title: string;
  onMenuClick: () => void;
  user: IUserPublic;
}

export default function Navbar({ title, onMenuClick, user }: NavbarProps) {
  return (
    <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg)', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={onMenuClick} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 20, padding: 4 }}>☰</button>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{title}</h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{user.name}</span>
        <Badge variant={user.role === 'admin' ? 'warning' : 'info'}>{user.role}</Badge>
      </div>
    </div>
  );
}