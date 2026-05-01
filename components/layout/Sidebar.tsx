'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { IUserPublic } from '@/types/user';
import { getInitials } from '@/utils/formatters';

interface SidebarProps {
  user: IUserPublic;
  mobileOpen: boolean;
  onClose: () => void;
}

const NAV = [
  { href: '/dashboard', label: 'Recommended', icon: '⭐' },
  { href: '/dashboard/jobs', label: 'Browse Jobs', icon: '🔍' },
  { href: '/dashboard/profile', label: 'Profile', icon: '👤' },
];

export default function Sidebar({ user, mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const navItems = user.role === 'admin' ? [...NAV, { href: '/dashboard/admin', label: 'Admin', icon: '⚙️' }] : NAV;

  const sidebar = (
    <div style={{ width: 240, height: '100vh', background: 'var(--bg)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, zIndex: 100 }}>
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>⚡</span>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>JobFinder</span>
        </div>
      </div>
      <nav style={{ flex: 1, padding: '12px 12px' }}>
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={onClose} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8,
              textDecoration: 'none', marginBottom: 4, fontSize: 14, fontWeight: 500, transition: 'all 0.15s',
              background: active ? 'var(--accent-dim, rgba(61,139,255,0.08))' : 'transparent',
              color: active ? 'var(--accent)' : 'var(--text-secondary)',
              borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
            }}>
              <span>{item.icon}</span>{item.label}
            </Link>
          );
        })}
      </nav>
      <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            {getInitials(user.name)}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
          </div>
        </div>
        <button onClick={logout} style={{ width: '100%', padding: '8px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div style={{ display: 'none' }} className="desktop-sidebar">{sidebar}</div>
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={onClose}>
          <div onClick={(e) => e.stopPropagation()}>{sidebar}</div>
        </div>
      )}
      <style>{`@media(min-width:768px){.desktop-sidebar{display:block!important;}}`}</style>
    </>
  );
}