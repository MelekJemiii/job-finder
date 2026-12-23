'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/client';

export default function Nav({ admin }: { admin: boolean }) {
  const path = usePathname();
  const links = [['/jobs', 'Departures'], ['/trips', 'My trips'], ['/passport', 'Passport'], ...(admin ? [['/admin', 'Manage ads']] : [])];
  return (
    <header className="wrap top">
      <Link href="/jobs" className="logo">Job Finder</Link>
      {links.map(([href, name]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{name}</Link>)}
      <button className="push" onClick={() => api('auth/logout', 'POST').finally(() => (window.location.href = '/'))}>Sign out</button>
    </header>
  );
}
