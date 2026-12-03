# keyboard

A desktop-first **PWA to learn and practise touch typing, Arabic first, then English**: the guided, lesson-by-lesson course of TypingClub with the minimal, fast, themeable feel of MonkeyType. No videos, only hands-on practice.

> **Status: M1 + polish (settings, themes, sounds, caret, EN/AR interface).** Every lesson of both courses is playable in the browser (native or emulated layout, stars on the results screen). Progress is not saved yet; that comes in M2.

## Run it

```bash
npm run app:install   # once: installs app/ dependencies
npm run dev           # http://localhost:5173
npm test              # content tests + app unit tests
npm run build         # typecheck + production build in app/dist
```

No Arabic keyboard? Click **emulate layout** (or the banner that appears when you type Latin letters into an Arabic lesson) and type on the physical keys shown on the on-screen keyboard.

## Host it

The app is a static site. Any static host works if it serves `index.html` for unknown paths, because routes such as `/learn/ar/...` are client-side.

- **Docker / nginx:** `docker build -t keyboard . && docker run -p 8080:80 keyboard`. The nginx config is in [`deploy/nginx.conf`](deploy/nginx.conf): hashed assets are cached as immutable, and `index.html` is served `no-cache`.
- **Vercel:** import the repository with the root directory left at the repo root. [`vercel.json`](vercel.json) sets the install and build commands, the `app/dist` output, the SPA fallback and the asset cache headers, so no dashboard settings are needed.
- **Netlify / Cloudflare Pages:** build command `npm run app:install && npm run build`, publish directory `app/dist`. `app/public/_redirects` provides the SPA fallback.

## What's here

| Path | What |
|---|---|
| [`docs/research.md`](docs/research.md) | How TypingClub and MonkeyType are built, Arabic-specific findings, pedagogy |
| [`docs/product-spec.md`](docs/product-spec.md) | Features, lesson types, grading/stars, sounds, UX |
| [`docs/architecture.md`](docs/architecture.md) | Tech stack, typing engine, data model, content pipeline, deployment |
| [`docs/roadmap.md`](docs/roadmap.md) | Milestones M1–M6 and open questions |
| [`CLAUDE.md`](CLAUDE.md) | Conventions for contributors and agents |
| `content/layouts/` | Arabic PC-101 and English QWERTY, with finger assignments |
| `content/words/`, `content/texts/` | Original word lists, sentences, patterns, tricky words, passages |
| `content/courses/` | **Generated** courses: `ar.json` (231 lessons), `en.json` (249) |
| `scripts/` | Pure, tested content pipeline: outlines → courses, plus a validator |
| `app/` | Vite + React + TS app: `src/engine` (pure typing engine), `src/input` (keyboard adapter), `src/features` (course map, lesson player) |

## The course in one minute

TypingClub's proven structure: **home row → top row → bottom row → words → shift → sentences → numbers → symbols → patterns → tricky words → passages → dynamic practice.** Each new key pair gets a score-free introduction, then practice, mixed practice, real words and a review; one-hand *anchor* and *travel* lessons break hunt-and-peck habits. Lessons are graded with **min accuracy / min WPM / goal WPM** and awarded 1–5 stars; pass to unlock the next one.

Arabic specifics: key order follows TypingClub's finger progression but teaches `ل ا` second so real words unlock early; Shift (hamza forms and punctuation) comes right after the first words; `لا` is a ligature key; and an emulated layout lets you learn Arabic on a US keyboard.

## Content pipeline

Requires Node ≥ 20 (no dependencies).

```bash
npm run content          # build courses, validate them, run the tests
npm run content:build    # content/courses/*.json from scripts/outlines/*.mjs
npm run content:validate # every lesson only uses keys unlocked so far, etc.
npm run content:test     # unit tests for the pure modules
```

## Roadmap

M1 scaffold + typing engine + RTL spike → M2 course player → M3 sounds/animations/streaks → M4 practice + adaptive → M5 PWA + English → M6 Postgres sync + deploy. Details in [`docs/roadmap.md`](docs/roadmap.md).
