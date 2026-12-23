import SiteHeader from '@/components/SiteHeader';
import SkillBars from '@/components/SkillBars';
import { SKILL_COUNT } from '@/lib/skills';

export const metadata = { title: 'How it works', description: 'How Job Finder scores a job, how well it reads ads, and how your resume is protected.' };

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="wrap sec">
          <div className="split"><h1 className="big">A score you can check</h1><p>No secret formula. Three things add up to 100, and every job shows you which points it got.</p></div>
          <div className="parts">
            <div style={{ flex: 70 }}><strong className="cond">70</strong><span>Skills. A close one, such as Vue.js when you know React, counts for half</span></div>
            <div style={{ flex: 15 }}><strong className="cond">15</strong><span>Level</span></div>
            <div style={{ flex: 15 }}><strong className="cond">15</strong><span>Trip</span></div>
          </div>
        </section>
        <section className="deep">
          <div className="wrap sec">
            <div className="split"><h2 className="big">It reads every kind of job</h2><p>The first version only knew software. It now knows {SKILL_COUNT} skills in 12 fields, from accounting to cooking, in English and French.</p></div>
            <SkillBars />
            <p className="soft" style={{ marginTop: 26, maxWidth: '72ch' }}>Measured on 584 real ads for computing, sales, finance and human resources that we did not look at while writing the list. The skills in them were marked by an AI, not by people, so read this as a comparison and not as an exact mark. Soft skills, such as teamwork, are left out on purpose.</p>
            <p className="soft" style={{ marginTop: 14, maxWidth: '72ch' }}>For the last line, people marked 1,174 skills in other ads (SkillSpan, CC BY 4.0). There, a small model that we trained on 7,974 lines of job ads helps the list: it recognises a tool from the way it is written and the words around it. About a third of what the two name together is not a skill, so its finds are shown apart and never change the score.</p>
          </div>
        </section>
        <section className="wrap sec">
          <h2 className="big" style={{ marginBottom: 40 }}>Your papers stay yours</h2>
          <div className="gates">
            <div className="gate"><span>1</span><span>Your resume, letters and notes are encrypted before they reach the database, when the site has its key set up.</span></div>
            <div className="gate"><span>2</span><span>Search by meaning runs on your own device. What you type there is not sent to us.</span></div>
            <div className="gate"><span>3</span><span>Guessing a password is stopped after ten tries, and a new password signs out every other device.</span></div>
            <div className="gate"><span>4</span><span>Download everything, or delete everything, from your passport.</span></div>
          </div>
        </section>
      </main>
    </>
  );
}
