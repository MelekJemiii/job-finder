# Job Finder

A departures board for jobs. It shows what you could board today, how far it is, and gives every application its own pass.

![The start page](docs/home.png)
![The board: jobs that fit, with the reasons](docs/board.png)
![Boarding passes for two applications](docs/trips.png)
![The interview check](docs/check.png)

## What it does

- **Explains every score.** Skills count for 70 points, level and trip for 15 each. You see what you have and what is missing.
- **Counts the trip.** Your home and the jobs go on a map (OpenStreetMap). You set the longest trip you accept, by bike or public transport.
- **Compares the salary** with the closest jobs on the board.
- **Gives each application a pass**: the letter, the interview date, when to leave home, a file for your calendar, and a reminder to send after seven days of silence.
- **Reads ads from other sites.** Paste a link and it fills in the pass, when the site allows it.
- **Prepares the interview.** Questions from the ad and your resume, one gate at a time. Answer out loud or in writing and get feedback.
- **Searches by meaning.** "Helping patients with a phone app" finds the mobile developer job at a clinic. A small AI model (MiniLM, 23 MB) does this in your browser.
- **Fills in your passport from your resume.** A skill is only kept if it is written there. You can download or delete everything.
- **E-mails you** on the days when a new job fits.
- **For admins**: add, edit and close ads, or import remote jobs from [Remotive](https://remotive.com), with a link back to each original ad.

## Run it

You need Node.js 22 and a MongoDB database (local or Atlas).

```bash
npm install
cp .env.example .env.local   # then set MONGODB_URI and JWT_SECRET
npm run seed                 # optional: 12 example ads from invented companies
npm run dev                  # http://localhost:3000
```

Everything works without AI: letters, questions and feedback then come from rules. For better ones, add a free [Groq key](https://console.groq.com/keys), or any OpenAI-compatible API such as Ollama.

For the e-mails, set the SMTP values and `CRON_SECRET`, and call `/api/cron/alerts` once a day. On Vercel, `vercel.json` does it.

To manage ads, register, run `npm run make-admin -- you@example.com` and sign in again.

## How it is built

Next.js 16, React 19, TypeScript, MongoDB (Mongoose), Zod, Transformers.js, Leaflet, Nodemailer, Vitest.

| File | Role |
| --- | --- |
| `lib/matcher.ts` | The score and its reasons |
| `lib/search.ts`, `lib/meaning.ts` | Filters, and the model that runs in the browser |
| `lib/assistant.ts`, `lib/llm.ts` | AI tasks, with a schema and a check on every answer |
| `lib/travel.ts`, `lib/places.ts` | Trip times, and finding towns on the map |
| `lib/prepare.ts` | Letters, questions and feedback without AI |
| `lib/fetch-page.ts`, `lib/read-ad.ts` | Opening a link safely (never an address inside the network) and reading the ad |
| `lib/http.ts` | Sessions, validation and errors for all API routes |

Sessions use httpOnly cookies, sign-in is rate limited, and every query on a card includes its owner's id. `npm test` runs the tests.

## Limits

- The score compares lists of skills. It does not know how well you master them.
- Search by meaning works best in English.
- Trip times are estimates from the distance, not a timetable. The job page links to the real way.
- Many big job sites block the reading of their ads. Paste the text instead.
- The free servers of OpenStreetMap are for light use. For many visitors, set `GEOCODER_URL` and another map server.
- Speaking works in Chrome, Edge and Safari. Some browsers send the sound to their maker to turn it into text.
- The AI check covers numbers, not every word. Read a letter before you send it.
