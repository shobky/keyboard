# Architecture

Goal: the simplest stack that gives a fast, offline-capable, easily deployable typing app, with room to add accounts later.

## Decision summary

| Concern | Choice | Why |
|---|---|---|
| App | **Vite + React + TypeScript (strict)** | Fast dev, huge ecosystem, trivial static deploy |
| Styling | **Tailwind CSS** + CSS variables for themes | Theme tokens map 1:1 to MonkeyType's |
| State | **Zustand** | Tiny; the typing engine is *not* in React state |
| Routing | **React Router** | Simple SPA routes |
| PWA | **vite-plugin-pwa** (Workbox) | Installable, offline lessons, auto-update |
| Local data | **Dexie (IndexedDB)** | Local-first progress, attempts, stats |
| Audio | **Web Audio API** (generated) | No assets, no licensing, tiny |
| Charts | uPlot or Chart.js | WPM-over-time |
| Tests | **Vitest** (unit) + **Playwright** (e2e, RTL) | Playwright is preinstalled in the dev environment |
| Backend (M6) | **Hono + Drizzle + Postgres** | Optional sync and accounts; one container |
| Deploy | Static build behind **nginx** (Dockerfile); `docker-compose` adds Postgres in M6 | Runs anywhere |

**Why not Next.js?** A typing app is client-side by nature, SSR buys little, and offline PWA is simpler with a plain SPA. **Why not Solid/Svelte?** Both are good; React is chosen for contributor familiarity and component libraries.

**No database in v1.** All progress lives in the browser: today a versioned `localStorage` record (`app/src/progress/`, same shape as the `progress` table below, validated on load), moving to IndexedDB when attempts and key stats arrive. Postgres arrives only with accounts (M6), and the IndexedDB schema doubles as the sync schema.

## Repository layout (target)

```
/
├─ content/                 # data only (this PR)
│  ├─ layouts/              #   ar-101.json, en-qwerty.json
│  ├─ words/                #   <lang>-common.json
│  ├─ texts/                #   <lang>.json (sentences, patterns, tricky, passages)
│  └─ courses/              #   GENERATED <lang>.json  (committed)
├─ scripts/                 # content pipeline (this PR)
│  ├─ lib/ outlines/        #   pure, tested modules
│  ├─ build-course.mjs      #   outlines + content -> courses
│  └─ validate-content.mjs
├─ docs/
├─ app/                     # M1+: the Vite app
│  ├─ src/
│  │  ├─ engine/            #   pure typing engine (no React)
│  │  ├─ content/           #   typed loaders for ../content
│  │  ├─ features/          #   lesson-player, course-map, practice, stats, settings
│  │  ├─ audio/  theme/  storage/  ui/
│  │  └─ main.tsx
│  └─ e2e/
├─ server/                  # M6: Hono + Drizzle
├─ Dockerfile  docker-compose.yml  nginx.conf
```

`content/` stays at the repo root so the app, the pipeline, and (later) the server all read the same files. The app imports it through a Vite alias.

## Content pipeline

```
content/layouts/*.json ─┐
content/words/*.json   ─┼─> scripts/outlines/<lang>.mjs ─> scripts/build-course.mjs ─> content/courses/<lang>.json
content/texts/*.json   ─┘                                              │
                                              scripts/validate-content.mjs  (CI gate)
```

- **Outlines** (`scripts/outlines/*.mjs`) are plain data: sections, key groups in teaching order, grading targets. Changing the course = editing an outline and rebuilding.
- **Builders** (`scripts/lib/sections/*.mjs`) are pure functions `(ctx, section, pool) -> { lessons, pool }`. A *pool* is the immutable set of unlocked keys.
- **Determinism:** every lesson has its own seeded RNG (`hash(course:section:lessonKey)`), so editing one lesson never reshuffles another and builds are byte-identical.
- **Validator** enforces: every character is typable with that lesson's unlocked keys; `لا` never appears before its key; each letter key is introduced exactly once; unlocked keys only grow; lesson length and targets are sane; word lessons have enough distinct words.
- Generated courses are **committed**, so the app has no build-time dependency on the generator, and diffs show exactly what learners will type.

`npm run content` runs build → validate → test.

### Course JSON (what the app consumes)

See [product-spec §Course model](product-spec.md#course-model). Key points: `allowedKeys` and `allowedShift` are cumulative physical key `code`s; `newKeys` entries look like `KeyF` or `Shift+KeyH`; `text` is `null` only for `dynamic` lessons.

## Typing engine (`app/src/engine`)

Pure TypeScript, no DOM, no React: easy to test and reuse in practice mode, results and playback.

```ts
type EngineState = {
  expected: string[];          // code points of the lesson text
  typed: Array<{ ch: string; t: number; ok: boolean }>;
  cursor: number;
  startedAt: number | null;
  errors: Record<string, number>;        // per expected char
};

reduce(state, event: KeyInput, opts): EngineState   // opts: blockOnError, backspace
stats(state, now): { wpm, accuracy, perKey, elapsedMs }
```

- `KeyInput` = `{ type: 'char', ch, code, shift, t } | { type: 'backspace', t }`. The adapter layer converts `KeyboardEvent` into it using either `event.key` (native) or the layout table + `event.code` (emulated).
- **Ligature keys:** on Linux the Arabic `B` key emits one presentation-form code point (`U+FEFB` ﻻ, Shift+B `U+FEF5`, Shift+G `U+FEF7`, Shift+T `U+FEF9`), while lesson text uses the two-character form. The adapter must **NFKC-normalize `event.key`** (NFKC turns `U+FEFB` into `ل` + `ا`), and `reduce` must accept a multi-code-point input and advance the cursor by its length, which breaks the one-keystroke-per-character assumption in `typed[]`. M1 test: one `B` keystroke completes `لا`.
- **Characters, not keys,** are compared; expected text is split by code points (important for Arabic combining marks).
- The hot path (keydown → state → caret) bypasses React: the player keeps the state in a ref, updates per-character spans through direct class changes, and publishes to Zustand only on completion or low-frequency ticks.
- **Playback** replays `typed[].t` against the same text.

### Arabic rendering risks (spike in M1)

1. **Joining/shaping.** Each letter in its own `<span>` can break contextual forms in some engines. Plan: spans carry only *colour* (no margin/padding/transform), which Chrome and Firefox shape correctly; verify with Playwright screenshots. Fallback: word-level spans + a coloured overlay, or `text-rendering: optimizeLegibility` with a ZWJ strategy.
2. **Caret position** in RTL: compute from `Range.getBoundingClientRect()` on the current span; animate with `transform`.
3. **Mixed-direction text** (digits, Latin punctuation inside Arabic): wrap the text container with `dir="rtl"` and the expected text in `<bdi>` per word.
4. **Font:** Vazirmatn (OFL), self-hosted, `font-display: swap`, subset to Arabic + Latin.

## Data model (IndexedDB via Dexie)

```ts
settings   { id: 'me', theme, soundVolume, layoutMode: 'native'|'emulated', handGuide, keyboardGuide,
             blockOnError, backspace, liveStats, fontSize, dailyGoalMin, language }
progress   { courseId+lessonId (PK), stars, bestWpm, bestAcc, attempts, completedAt, platinum }
attempts   { id++, courseId, lessonId, at, wpm, acc, durationMs, errors{ch:n}, keystrokes: [dt, ch, ok][] }
daily      { date (PK), seconds, lessons, xp }
keyStats   { courseId+key (PK), seen, wrong, ewmaMs }         // powers dynamic lessons + heatmap
badges     { id (PK), earnedAt }
```

`keystrokes` is compact (delta ms, char, ok) so playback is cheap to store. `keyStats` is updated at the end of each attempt; the **dynamic lesson** generator reads the 5–8 keys with the worst `wrong/seen` and `ewmaMs`, then builds words from `content/words` that contain them (the same `wordsText`/`drillText` logic as the pipeline, ported to TS).

## Postgres and accounts (M6, not before)

- Single Hono server in the same container image family; Drizzle schema mirrors the IndexedDB tables (`user_id` added). Endpoints: auth (email magic link or OAuth), `POST /sync/push`, `GET /sync/pull?since=`.
- Conflict rule: `progress` keeps the max stars/WPM per lesson; `attempts` are append-only; `settings` last-write-wins.
- `docker-compose.yml`: `app` (nginx static) + `api` + `db` (postgres:16) + volume. Env via `.env`.

## Deployment

- **v1:** `npm run build` → `dist/` → nginx container (Dockerfile) or any static host (Netlify, Cloudflare Pages, GitHub Pages). Service worker precaches the app shell and both course JSONs (≈ 200 KB each, gzip much less).
- **Caching:** hashed assets `immutable`; `index.html` and `sw.js` `no-cache`.
- **CI (GitHub Actions):** `npm run content` (build must produce no diff + validate + tests) → typecheck → unit → Playwright (Arabic RTL screenshots) → build.

## Engineering conventions

See [`CLAUDE.md`](../CLAUDE.md): small files, pure functions, strict TypeScript, content validated before it ships.
