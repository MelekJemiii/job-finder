# JobFinder

**A job board that scores every offer against your skills, level and location.**

![Recommended jobs with their match scores](docs/matches.png)

## The match score

| Part | Points | Rule |
|---|---|---|
| Skills | 70 | Share of the job's required skills that you have |
| Experience | 15 | Your level is at least the one asked for |
| Location | 15 | Your preferred city, or a remote job |

From 70 points a job is a **top match**, and you can get your top matches by e-mail (once every 24 hours).

## Features

- Search and filter jobs by text, place and level
- Profile with skills, level and preferred location
- Admin page: create, edit and close jobs, or import remote jobs from the [Remotive](https://remotive.com) API
- Rate-limited sign-in, roles checked on the server, input validated with Zod

## Stack

Next.js 16, React 19, TypeScript, MongoDB (Mongoose), Zod, JWT in httpOnly cookies, Nodemailer, Vitest.

## Run it

You need Node.js 22 and a MongoDB database (local or Atlas).

```bash
git clone https://github.com/MelekJemiii/job-finder.git
cd job-finder
npm install
cp .env.example .env.local   # then set MONGODB_URI and JWT_SECRET
npm run dev                  # http://localhost:3000
```

Register in the app, then `npm run make-admin -- you@example.com` and sign in again to add jobs.
`npm test` runs the unit tests, and `npm run build` makes a production build.
