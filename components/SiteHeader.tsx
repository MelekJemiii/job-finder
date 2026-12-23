import Link from 'next/link';

/** The header for people who are not signed in. */
export default function SiteHeader() {
  return (
    <header className="wrap top">
      <Link href="/" className="logo">Job Finder</Link>
      <Link className="hide-small" href="/#board">Departures</Link>
      <Link className="hide-small" href="/#pass">My trips</Link>
      <Link className="hide-small" href="/#check">Interview check</Link>
      <Link className="hide-small" href="/#passport">Passport</Link>
      <Link className="hide-small" href="/how-it-works">How it works</Link>
      <Link className="push" href="/login">Sign in</Link>
      <Link className="btn btn-main" href="/register">Check in</Link>
    </header>
  );
}
