# RoomProof

Verified student housing near campus: PGs, hostels and shared flats with the **true monthly cost**, walk time and verification date up front.

One Next.js codebase serves the **desktop web app** (1024px and up) and the **installable mobile PWA**.

Design source: Figma file `RoomProof` (mobile UI kit `9:68`, desktop UI kit page `78:1116`, screens on Page 1).

## Run

Needs Node 20+ and Docker (for the local PostgreSQL).

```bash
npm install
cp .env.example .env.local   # then set SESSION_SECRET (the file says how)
npm run db:up        # PostgreSQL 17 on localhost:5433
npm run db:migrate   # apply drizzle/ migrations
npm run db:seed      # demo campus, 8 listings, 5 students, board posts
npm run dev          # http://localhost:3000
npm run build && npm start   # production build; the service worker only registers in production
```

`next build` reads the database (listing pages are prerendered), so start it first.

### Signing in

Students sign in with a 6-digit code sent to their college email through [Resend](https://resend.com).
Without `RESEND_API_KEY`, the **development** server shows the code on screen instead; a production
server refuses to send codes until the key and `EMAIL_FROM` are set. The seeded demo student is
`aarav.m@college.edu`; the seeded verification-team member is `team@college.edu`, who also sees
the **Verification console** (`/team`): student reports to close, and per-listing vacancy re-checks
that email students who saved the listing when beds open up.

### Environment

| Variable | Needed | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | always | PostgreSQL connection string |
| `SESSION_SECRET` | production | Signs the session cookie and hashes sign-in codes |
| `RESEND_API_KEY`, `EMAIL_FROM` | production | Sign-in codes and board messages by email |
| `NEXT_PUBLIC_DEMO_MODE` | optional | `1` on a demo deployment without email: sign-in codes show on screen, so anyone can sign in as anyone |
| `APP_URL` | optional | Public address, for links in vacancy alert emails |
| `PILOT_CAMPUS_ID` | optional | Which campus the app serves when there are several |

### Database scripts

| Script | Does |
| --- | --- |
| `npm run db:generate` | Writes a migration after you change `src/db/schema.ts` |
| `npm run db:migrate` | Applies pending migrations |
| `npm run db:seed` | Resets the demo data; refuses in production unless run with `-- --force` |
| `npm run db:studio` | Opens Drizzle Studio |
| `npm run team:add -- <email> [--remove]` | Gives a signed-up account access to the verification console |

## Deploy (demo, Vercel + Neon)

1. Import the GitHub repo in Vercel.
2. In the project's **Storage** tab, add a **Neon** Postgres database; it sets `DATABASE_URL`.
3. Add `SESSION_SECRET` (see `.env.example`) and `NEXT_PUBLIC_DEMO_MODE=1`. To email codes instead,
   set `RESEND_API_KEY` and `EMAIL_FROM` from a verified Resend domain and leave demo mode off.
4. Deploy. `vercel.json` runs the migrations, seeds the demo data if the database is empty, and builds.

## Tests

End-to-end tests (Playwright, in `e2e/`) drive a production build against the seeded database.
Each run re-seeds the data. Sign-in emails go to a local mail sink (`e2e/mail-sink.mjs`), so the tests
read real codes without sending mail. They use the installed Google Chrome.

```bash
npm run db:up && npm run db:migrate   # once
npm run build                         # the tests start `next start` on :3100
npm run test:e2e
```

CI (`.github/workflows/ci.yml`) runs typecheck, lint, build and these tests on every pull request
and push to `main`, against a PostgreSQL service container.

## Stack

- Next.js 16 (App Router, Cache Components, `experimental.useOffline`), React 19, TypeScript
- Tailwind CSS v4: design tokens in `src/app/globals.css` mirror the Figma variables
- Plus Jakarta Sans via `next/font`
- PostgreSQL with Drizzle ORM; email through Resend's HTTP API

## Layout

| Width | Layout |
| --- | --- |
| < 1024 | Mobile design: bottom tabs, quick-filter chips, filters bottom sheet |
| 1024–1279 | Top nav, feed and map; filters open in a dialog |
| ≥ 1280 | Full desktop: filter sidebar, feed and map, compare tray |

## Structure

```
src/app/(app)/           routes with the app shell (top nav / bottom tabs)
src/components/ui/       design-system primitives (Button, Chip, Switch, Sheet…)
src/components/discover/ Discover screen (cards, map, filters, compare tray)
src/db/                  schema, connection, seed script and seed data
drizzle/                 SQL migrations
src/lib/data/            data layer: every database read and write goes through here
src/lib/*-actions.ts     server actions (sign-in, the student's own data, community)
src/lib/filters.ts       filter + sort logic
src/lib/store.ts         device stores: update the screen at once, then sync to the server
public/sw.js             service worker (offline shell + runtime caching)
scripts/generate-icons.mjs  regenerates the PWA icon set
```
