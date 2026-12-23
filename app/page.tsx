import Image from 'next/image';
import Link from 'next/link';
import HomeBoard from '@/components/HomeBoard';
import HomeMap from '@/components/HomeMap';
import Icon from '@/components/Icon';
import SiteHeader from '@/components/SiteHeader';
import { SKILL_COUNT } from '@/lib/skills';

const GATES = ['Tell me about the booking platform you built.', 'How did you find out what made the page slow?', 'You have not worked with museums. What would you ask them first?', 'Tell me about a time a project went wrong.'];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="wrap hero">
          <div>
            <h1>Where do you work next?</h1>
            <p>Check in once with your resume. The board shows every job you could board today, and what is missing for the others.</p>
          </div>
          <Image src="/case.webp" alt="A yellow suitcase with a luggage tag" width={760} height={760} priority />
        </section>
        <HomeBoard />

        <section id="pass" className="yellow">
          <div className="wrap sec">
            <div className="split"><h2 className="big">Every application is a trip</h2><p>Your pass holds the letter, the date, the address and what to say. When something changes, so does the pass.</p></div>
            <div className="passes">
              <article className="pass">
                <div className="pass-main">
                  <div className="row"><strong>City Library</strong><span className="status push">Interview</span></div>
                  <div className="route"><div><p className="cond">You</p><p>Lyon 7</p></div><span className="dash" /><div><p className="cond">Web dev</p><p>Lyon 3, room 12</p></div></div>
                  <dl className="facts"><div><dt>Date</dt><dd>Tue 29 Dec</dd></div><div><dt>Time</dt><dd>14:00</dd></div><div><dt>Leave home</dt><dd>13:20</dd></div></dl>
                </div>
                <div className="pass-side"><strong>Bring</strong><span>Your letter</span><span>Two questions for them</span></div>
              </article>
              <article className="pass">
                <div className="pass-main">
                  <div className="row"><strong>Pocket Clinic</strong><span className="status push" data-stage="applied">Applied</span></div>
                  <div className="route"><div><p className="cond">You</p><p>Lyon 7</p></div><span className="dash" /><div><p className="cond">Mobile dev</p><p>Marseille</p></div></div>
                  <dl className="facts"><div><dt>Sent</dt><dd>14 Dec</dd></div><div><dt>Waiting</dt><dd>9 days</dd></div><div><dt>Answer</dt><dd>Delayed</dd></div></dl>
                </div>
                <div className="pass-side"><strong>Time to act</strong><span>A short, friendly reminder is ready to send</span></div>
              </article>
            </div>
            <p style={{ marginTop: 28, fontSize: '1.25rem' }}>Two example passes. Found a job on another site? Paste its link and it gets a pass too.</p>
          </div>
        </section>

        <HomeMap />

        <section id="check" className="wrap sec half">
          <div className="stack"><h2 className="big">Clear the interview check</h2><p className="soft">Questions from this job and your resume. Answer out loud or in writing, and pass each gate when you are ready.</p></div>
          <ol className="gates">
            {GATES.map((q, i) => (
              <li key={q} className="gate" data-open={i === 1}>
                <span className={i === 0 ? 'ok' : ''}><Icon name={i === 0 ? 'check' : i === 1 ? 'mic' : 'lock'} size={30} /></span>
                <span>{q}</span>
                {i === 0 && <strong>Passed</strong>}
              </li>
            ))}
          </ol>
        </section>

        <section className="yellow">
          <div className="wrap sec">
            <div className="split"><h2 className="big">One skill away</h2><p>The board also tells you what to learn next: the one skill that would put the most jobs on boarding.</p></div>
            <div className="learn" style={{ marginTop: 0 }}>
              <ul>
                {[['Docker', '3 more jobs. Close to your Kubernetes'], ['Power BI', '2 more jobs. Close to your Excel'], ['Accounting', '2 more jobs, asked for in 6']].map(([skill, note]) => <li key={skill} className="box"><strong className="cond">{skill}</strong><span>{note}</span></li>)}
              </ul>
              <p>An example. It works for any trade: the app knows {SKILL_COUNT} skills, from React to forklift driving. <Link href="/how-it-works">See how well it reads</Link></p>
            </div>
          </div>
        </section>

        <section id="passport" className="deep">
          <div className="wrap sec half even">
            <div className="passport">
              <div className="face" role="img" aria-label="Profile picture"><Icon name="user" size={84} /></div>
              <dl>
                <div className="wide"><dt>Name</dt><dd>Alex Sample</dd></div>
                <div><dt>Level</dt><dd>Mid</dd></div>
                <div><dt>Home</dt><dd>Lyon</dd></div>
                <div className="wide"><dt>Skills</dt><dd className="chips" style={{ font: 'inherit', marginTop: 6 }}>{['React', 'TypeScript', 'CSS', 'Node.js', 'PostgreSQL', 'Docker'].map((s) => <span key={s} className="tag">{s}</span>)}</dd></div>
              </dl>
            </div>
            <div className="stack">
              <h2 className="big">One passport, every job</h2>
              <p className="soft">Paste your resume and it fills itself in. It is yours: change it, download it or delete it whenever you want.</p>
              <p className="row" style={{ gap: '10px 26px', fontSize: '1.125rem', fontWeight: 600 }}><span className="row"><Icon name="lock" size={22} /> Only you can see it</span><span className="row"><Icon name="globe" size={22} /> Reads English and French resumes</span></p>
            </div>
          </div>
        </section>

        <section className="wrap end">
          <div className="split"><h2>Now boarding</h2><Link className="btn btn-main" href="/register" style={{ minHeight: 72, padding: '0 36px', fontSize: '1.375rem' }}>Check in with my resume</Link></div>
          <footer><strong className="push" style={{ marginLeft: 0, marginRight: 'auto' }}>Job Finder</strong><Link href="/how-it-works">How it works</Link><Link href="/privacy">Privacy</Link><Link href="/login">Sign in</Link></footer>
        </section>
      </main>
    </>
  );
}
