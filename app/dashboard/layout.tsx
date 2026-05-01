'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import { IUserPublic } from '@/types/user';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Recommended',
  '/dashboard/jobs': 'Browse Jobs',
  '/dashboard/profile': 'My Profile',
  '/dashboard/admin': 'Admin Panel',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUserPublic | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth/me').then(async (res) => {
      if (!res.ok) { router.push('/login'); return; }
      const { data } = await res.json();
      setUser(data);
    }).catch(() => router.push('/login'));
  }, [router]);

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ width: 36, height: 36, border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      </div>
    );
  }

  const title = PAGE_TITLES[pathname] || 'Dashboard';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar user={user} mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div style={{ marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar title={title} onMenuClick={() => setSidebarOpen(!sidebarOpen)} user={user} />
        <main style={{ flex: 1, padding: '32px 40px', maxWidth: 1100 }}>
          {children}
        </main>
      </div>
    </div>
  );
}