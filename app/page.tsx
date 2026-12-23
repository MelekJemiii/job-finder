import Link from 'next/link';
import HomeDemo from '@/components/HomeDemo';

export default function HomePage() {
  return (
    <>
      <header className="masthead">
        <div className="wrap">
          <Link href="/" className="logo">Job Finder</Link>
          <nav><Link href="/login">Sign in</Link></nav>
        </div>
      </header>
      <main>
        <section className="front">
          <div className="wrap">
            <h1>Circle the jobs that fit you</h1>
            <div className="cols">
              <p>Job Finder compares every ad with your skills, level and city, shows why it fits, and keeps track of what you applied for.</p>
              <Link className="btn btn-main" href="/register">Create my account</Link>
            </div>
          </div>
        </section>
        <HomeDemo />
      </main>
    </>
  );
}
