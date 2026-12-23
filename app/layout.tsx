import type { Metadata } from 'next';
import { connection } from 'next/server';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')),
  title: { default: 'Job Finder: where do you work next?', template: '%s | Job Finder' },
  description: 'A departures board for jobs: what fits you, how far it is, and a pass for every application.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection(); // every page is made on request, because its security number is new each time
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
