# RoomProof

Verified student housing near campus: PGs, hostels and shared flats with the **true monthly cost**, walk time and verification date up front.

One Next.js codebase serves the **desktop web app** (1024px and up) and the **installable mobile PWA**.

Design source: Figma file `RoomProof` (mobile UI kit `9:68`, desktop UI kit page `78:1116`, screens on Page 1).

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production build; the service worker only registers in production
```

## Stack

- Next.js 16 (App Router, Cache Components, `experimental.useOffline`), React 19, TypeScript
- Tailwind CSS v4: design tokens in `src/app/globals.css` mirror the Figma variables
- Plus Jakarta Sans via `next/font`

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
src/lib/data/            data layer: mock today, swap for a real API here only
src/lib/filters.ts       filter + sort logic
src/lib/store.ts         saved / compare selections (localStorage for now)
public/sw.js             service worker (offline shell + runtime caching)
scripts/generate-icons.mjs  regenerates the PWA icon set
```
