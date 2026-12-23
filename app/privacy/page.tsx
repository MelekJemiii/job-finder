import SiteHeader from '@/components/SiteHeader';
import { encrypts } from '@/lib/crypt';

export const metadata = { title: 'Privacy' };

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="wrap page">
        <article className="paper stack" style={{ maxWidth: 820, marginInline: 'auto' }}>
          <h1>What happens to your data</h1>
          <h2>What we keep</h2>
          <p>Your name, e-mail, a scrambled version of your password, and what you write in your passport and your trips. Nothing else.</p>
          {encrypts() && <p>Your resume, letters and notes are encrypted before they reach the database.</p>}
          <h2>Who else gets some of it</h2>
          <p>When you ask for a letter, questions or feedback, the parts of your resume that are needed go to the AI service that this site uses. If the site has no AI service, everything stays here.</p>
          <p>The name of your city goes to OpenStreetMap, to find it on the map. When you open the map, its pictures come from OpenStreetMap too.</p>
          <p>If you answer out loud, your browser turns your voice into text. Some browsers do that on the servers of their maker. This site never receives the sound.</p>
          <p>Search by meaning runs on your own device.</p>
          <h2>How to take it with you, or delete it</h2>
          <p>Your passport has a button that downloads everything as a file, and one that deletes the account at once, with every pass and letter.</p>
        </article>
      </main>
    </>
  );
}
