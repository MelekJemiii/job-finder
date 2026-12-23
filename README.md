# Job Finder

Job ads ranked by how well they fit you, with your best matches circled, and a tracker for your applications.

![The ads, with the best matches circled](docs/ads.png)
![One ad, with the reasons for its score and a letter](docs/ad.png)
![The application tracker](docs/tracker.png)

## What it does

- **Explains every score.** Skills count for 70 points, level and place for 15 each. You see which skills you have and which are missing.
- **Fills in your profile from your resume.** Paste the text: the app finds your skills, and AI adds your level and city. A skill is only kept if it is written in the resume.
- **Searches by meaning.** "Helping patients with a phone app" finds the mobile developer job at a clinic. A small AI model (MiniLM, 23 MB) does this in your browser.
- **Writes a letter and interview questions with AI**, from your resume and the ad. A number that is in neither of them becomes `[number]`.
- **Tracks applications** on a board: drag a card from Saved to Offer, keep notes and letters, add jobs from other sites.
- **E-mails you your top matches**, once a day at most.
- **For admins**: add, edit and close ads, or import remote jobs from [Remotive](https://remotive.com), with a link back to each original ad.

## Run it

You need Node.js 22 and a MongoDB database (local or Atlas).

```bash
npm install
cp .env.example .env.local   # then set MONGODB_URI and JWT_SECRET
npm run seed                 # optional: 12 example ads from invented companies
npm run dev                  # http://localhost:3000
```

Letters and interview questions need an AI key: a free [Groq key](https://console.groq.com/keys), or any OpenAI-compatible API such as Ollama. The rest works without one.

To manage ads, register, run `npm run make-admin -- you@example.com` and sign in again.

## How it is built

Next.js 16, React 19, TypeScript, MongoDB (Mongoose), Zod, Transformers.js, Nodemailer, Vitest.

| File | Role |
| --- | --- |
| `lib/matcher.ts` | The score and its reasons |
| `lib/search.ts`, `lib/meaning.ts` | Filters, and the model that runs in the browser |
| `lib/assistant.ts`, `lib/llm.ts` | AI tasks, with a schema and a check on every answer |
| `lib/http.ts` | Sessions, validation and errors for all API routes |

Sessions use httpOnly cookies, sign-in is rate limited, and every query on a card includes its owner's id. `npm test` runs the tests.

## Limits

- The score compares lists of skills. It does not know how well you master them.
- Search by meaning works best in English.
- The AI check covers numbers, not every word. Read a letter before you send it.
