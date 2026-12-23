'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/client';

export default function Nav({ admin }: { admin: boolean }) {
  const path = usePathname();
  const links = [['/jobs', 'Ads'], ['/tracker', 'Tracker'], ['/profile', 'Profile'], ...(admin ? [['/admin', 'Manage ads']] : [])];
  return (
    <header className="masthead">
      <div className="wrap">
        <Link href="/jobs" className="logo">Job Finder</Link>
        <nav>
          {links.map(([href, name]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{name}</Link>)}
          <button onClick={() => api('auth/logout', 'POST').finally(() => (window.location.href = '/'))}>Sign out</button>
        </nav>
      </div>
    </header>
  );
}
