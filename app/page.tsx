import Link from 'next/link';

const FEATURES = [
  { icon: '🧠', title: 'AI Job Matching', desc: 'Our algorithm scores every job against your skills, location, and experience — so you see the best fits first.' },
  { icon: '⚡', title: 'Skill Analysis', desc: 'Add your skills once. We highlight exactly which skills match each job and show you your compatibility score.' },
  { icon: '📧', title: 'Email Alerts', desc: 'Get notified by email when high-match jobs (70%+) are available. One click, straight to your inbox.' },
];

const STEPS = [
  { n: '1', title: 'Create your profile', desc: 'Add your skills, experience level, and preferred location.' },
  { n: '2', title: 'Browse matches', desc: 'See jobs ranked by your personal AI match score.' },
  { n: '3', title: 'Apply with confidence', desc: 'Know exactly why a job is a good fit before you apply.' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 40px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'rgba(10,12,16,0.9)', backdropFilter: 'blur(12px)', zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>⚡</span>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 20 }}>JobFinder</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link href="/login" style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid var(--border)', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14 }}>Sign In</Link>
          <Link href="/register" style={{ padding: '8px 18px', borderRadius: 8, background: 'var(--accent)', color: '#fff', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Get Started</Link>
        </div>
      </nav>

      <section style={{ textAlign: 'center', padding: '100px 24px 80px', maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(61,139,255,0.2)', borderRadius: 100, marginBottom: 28, fontSize: 13, color: 'var(--accent)' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          AI-Powered · Free to use
        </div>
        <h1 style={{ fontSize: 'clamp(36px,6vw,68px)', fontWeight: 800, lineHeight: 1.05, marginBottom: 20 }}>
          Find Your Perfect Job<br />
          <span style={{ color: 'var(--accent)' }}>Matched by AI</span>
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
          Stop guessing which jobs fit you. Our AI ranks every listing by your skills, experience, and location — so you find the right role faster.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/register" style={{ padding: '14px 32px', borderRadius: 10, background: 'var(--accent)', color: '#fff', textDecoration: 'none', fontSize: 16, fontWeight: 600 }}>Get Started Free →</Link>
          <Link href="/login" style={{ padding: '14px 32px', borderRadius: 10, border: '1px solid var(--border)', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 16 }}>Sign In</Link>
        </div>
      </section>

      <section style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20 }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 28 }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 100px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 32, fontWeight: 700, marginBottom: 48 }}>How it works</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {STEPS.map((s) => (
            <div key={s.n} style={{ display: 'flex', alignItems: 'flex-start', gap: 20, textAlign: 'left' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{s.n}</div>
              <div>
                <h4 style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{s.title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 56 }}>
          <Link href="/register" style={{ padding: '16px 40px', borderRadius: 10, background: 'var(--accent)', color: '#fff', textDecoration: 'none', fontSize: 16, fontWeight: 600 }}>Start Matching Now →</Link>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>© 2024 JobFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}
