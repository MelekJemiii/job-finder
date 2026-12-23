import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap page stack" style={{ justifyItems: 'start' }}>
      <h1>This page is not here</h1>
      <p>The ad may have been removed.</p>
      <Link className="btn btn-main" href="/jobs">See all the ads</Link>
    </main>
  );
}
