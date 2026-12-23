# Job Finder

A departures board for jobs. It shows what you could board today, how far it is, and gives every application its own pass.

![The start page](docs/home.png)
![The board: jobs that fit, with the reasons](docs/board.png)
![Boarding passes for two applications](docs/trips.png)
![The interview check](docs/check.png)

## What it does

- **Explains every score.** Skills count for 70 points, level and trip for 15 each. You see what you have, what is close and what is missing.
- **Counts the trip.** Your home and the jobs go on a map (OpenStreetMap). You set the longest trip you accept, by bike or public transport.
- **Compares the salary** with the closest jobs on the board.
- **Gives each application a pass**: the letter, the interview date, when to leave home, a file for your calendar, and a reminder to send after seven days of silence.
- **Reads ads from other sites.** Paste a link and it fills in the pass, when the site allows it.
- **Prepares the interview.** Questions from the ad and your resume, one gate at a time. Answer out loud or in writing and get feedback.
- **Searches by meaning.** "Helping patients with a phone app" finds the mobile developer job at a clinic. A small AI model (MiniLM, 23 MB) does this in your browser.
- **Fills in your passport from your resume.** A skill is only kept if it is written there. You can download or delete everything.
- **Tells you what to learn next**: the one skill that would put the most jobs on boarding.
- **Counts your journey**: applications sent, this week, answers, interviews and offers.
- **E-mails you** on the days when a new job fits.
- **For admins**: add, edit and close ads, or import jobs from [Remotive](https://remotive.com) or [Arbeitnow](https://www.arbeitnow.com), with a link back to each original ad.

## Run it

You need Node.js 22 and a MongoDB database (local or Atlas).

```bash
npm install
cp .env.example .env.local   # then set MONGODB_URI and JWT_SECRET
npm run seed                 # optional: 12 example ads from invented companies
npm run dev                  # http://localhost:3000
```

Set `ENCRYPTION_KEY` too. Resumes, letters and notes are then encrypted in the database. Keep a copy: without it nobody can read them again.

Everything works without AI: letters, questions and feedback then come from rules. For better ones, add a free [Groq key](https://console.groq.com/keys), or any OpenAI-compatible API such as Ollama.

For the e-mails, set the SMTP values and `CRON_SECRET`, and call `/api/cron/alerts` once a day. On Vercel, `vercel.json` does it.

To manage ads, register, run `npm run make-admin -- you@example.com` and sign in again.

## How well it reads an ad

The app knows 279 skills in 12 fields, in English and French, from React to forklift driving. The test uses 584 real ads that were not looked at while writing the list:

| | First version | Now |
| --- | --- | --- |
| Skills recognised | 4% | 51% |
| Ads with at least two skills found | 9% | 96% |

The skills in those ads were marked by an AI, not by people, so read this as a comparison and not as an exact mark. Soft skills, such as teamwork, are left out on purpose. Repeat it with `npm run evaluate -- ads.jsonl`; the script says where the ads come from.

A list only finds what is on it. A small model (84 KB, `lib/tagger.ts`) also recognises tools that are not, from the way they are written and the words around them. On 1,174 skills that people marked in other ads ([SkillSpan](https://huggingface.co/datasets/jjzha/skillspan), CC BY 4.0), the list alone finds 34%, and both together 50%. About a third of what they name is not a skill, so the finds of the model are shown apart. `npm run evaluate:tagger -- test.json` repeats this test, and `scripts/train-tagger.py` the training.

## Security

- Resumes, letters and notes are encrypted (AES-256-GCM). To change the key, put the old one in `ENCRYPTION_KEY_OLD`.
- Passwords published in data leaks are refused (haveibeenpwned.com gets 5 characters of a fingerprint, never the password).
- A content policy with a new code for each page blocks scripts that are not ours. Requests from other sites are refused.
- Ten wrong passwords lock the sign-in for a while, counted in the database. A stranger who guesses cannot lock you out of a browser you have used before. A new password signs out every other device.
- An admin who loses the role loses it at once.
- Links to ads are never opened inside your network, and a hostile page cannot keep the server busy.

## How it is built

Next.js 16, React 19, TypeScript, MongoDB (Mongoose), Zod, Transformers.js, Leaflet, Nodemailer, Vitest.

| File | Role |
| --- | --- |
| `lib/matcher.ts` | The score and its reasons |
| `lib/skills.ts`, `lib/learn.ts` | The skills, which ones are close, and what to learn next |
| `lib/search.ts`, `lib/meaning.ts` | Filters, and the model that runs in the browser |
| `lib/assistant.ts`, `lib/llm.ts` | AI tasks, with a schema and a check on every answer |
| `lib/travel.ts`, `lib/places.ts` | Trip times, and finding towns on the map |
| `lib/prepare.ts` | Letters, questions and feedback without AI |
| `lib/fetch-page.ts`, `lib/read-ad.ts` | Opening a link safely (never an address inside the network) and reading the ad |
| `proxy.ts`, `lib/crypt.ts`, `lib/rateLimit.ts` | Page policy, encryption, limits |
| `lib/http.ts` | Sessions, validation and errors for all API routes |

Sessions use httpOnly cookies, sign-in is rate limited, and every query on a card includes its owner's id. `npm test` runs the tests.

## Limits

- The score compares lists of skills. It does not know how well you master them.
- Half of the skills in an ad can still be missed, mostly rare ones or long descriptions of a task.
- Search by meaning works best in English.
- Trip times are estimates from the distance, not a timetable. The job page links to the real way.
- Many big job sites block the reading of their ads. Paste the text instead.
- The free servers of OpenStreetMap are for light use. For many visitors, set `GEOCODER_URL` and another map server.
- Speaking works in Chrome, Edge and Safari. Some browsers send the sound to their maker to turn it into text.
- The AI check covers numbers, not every word. Read a letter before you send it.
