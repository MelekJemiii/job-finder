import type { Metadata } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Job Finder: circle the jobs that fit you', template: '%s | Job Finder' },
  description: 'Job ads ranked by how well they fit your skills, level and city, with a tracker for your applications.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
