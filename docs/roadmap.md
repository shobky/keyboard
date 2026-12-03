# Roadmap

Each milestone ends with something playable and tested. **Status:** M0 (research, plan, content) is this PR.

## M0: research, plan, content ✅ (this PR)

- Research notes, product spec, architecture, roadmap.
- Layouts (Arabic PC-101, English QWERTY), curated word lists, sentences, patterns, tricky words, passages.
- Content pipeline: outlines → generated courses (Arabic 231 lessons, English 249) + validator + tests.
- **Open item:** live TypingClub walkthrough through the user's own browser ([research §5](research.md#5-todo-live-typingclub-walkthrough)).

## M1: scaffold, engine, RTL spike (in progress)

**Done:** Vite + React + TS strict + Tailwind v4 + Vitest, CI workflow, pure engine (`reduce`, `stats`, `computeStars`) with tests for Arabic code points, the `لا` key, block-on-error and backspace; native + emulated input adapter with wrong-layout detection; course map and lesson player for every lesson (on-screen keyboard with finger colours, results with stars). Letter joining checked by screenshot in Chrome with per-letter colour spans. **Left:** Playwright screenshot tests, ESLint + Prettier, the hot-path ref/direct-DOM optimisation (React re-renders per keystroke for now), and the Windows/macOS layout-pair check.

- `app/`: Vite + React + TS strict + Tailwind + Vitest + Playwright; ESLint + Prettier; CI.
- `engine/`: `reduce`, `stats`, key-input adapters (native + emulated layout), full unit tests (Arabic code points, `لا`, block-on-error, backspace).
- **Spike:** render an Arabic lesson text with per-letter spans and a smooth RTL caret; Playwright screenshot checks letter joining.
- *Done when:* a hard-coded Arabic lesson is typeable end-to-end on both an Arabic OS layout and a US keyboard (emulated).

## M2: course player

- Typed loaders for `content/courses/*.json`; course map with lock/unlock and stars.
- Lesson player: text, on-screen keyboard with finger colours, hand guide (done: SVG hands whose active finger reaches the next key), intro cards, results screen with `computeStars` (port of `scripts/lib/stars.mjs`), Enter / Tab shortcuts.
- Progress saved in the browser (done: versioned `localStorage` store with stars, best scores, unlocks and Continue; IndexedDB/Dexie when attempts and key stats need it).
- *Done when:* a learner can play Arabic home-row lessons 1 → N, earn stars, unlock the next lesson, and reload without losing progress.

## M3: delight and consistency

- Web Audio sounds (key, error, stars, chime), star animation, confetti, focus mode, reduced-motion.
- XP / levels, daily goal, streaks, badges, practice calendar, attempt playback.
- *Done when:* a 10-minute session feels rewarding and the streak/goal persist across days.

## M4: practice and adaptive

- MonkeyType-style practice: time/words/quote/zen, punctuation/numbers toggles, results chart.
- `keyStats` + dynamic lessons + weak-key practice; per-key heatmap on the stats page.

## M5: PWA, settings, English

- `vite-plugin-pwa`: installable, offline, update prompt.
- Settings (themes, font size, sound, layout mode), theme switcher, accessibility pass (axe).
- Enable the English course; language switcher; localisation of UI strings (EN/AR).

## M6: backend, accounts, deploy

- Hono + Drizzle + Postgres (`docker-compose`), auth, sync push/pull, conflict rules.
- Production Dockerfile + nginx, CI/CD, domain, monitoring.

## Backlog

- Typing games (TypingClub has five).
- Harakat (tashkeel) lessons; Arabic symbol lessons (`/ ، ؛ ~ [ ] { }` and the remaining Shift layer).
- Egyptian / Maghrebi word lists; quotes mode with a curated Arabic quote set.
- Placement test; teacher/class mode; leaderboards; mobile layout.
- More layouts (AZERTY, Dvorak, Arabic 102 variants).

## Questions for the advisor review

0. **Layout fidelity:** `ar-101.json` is from XKB; confirm Windows Arabic 101 and macOS "Arabic - PC" match (M1).

1. **Key order:** is moving `ل ا` second a good trade-off versus TypingClub's identical-physical-order approach?
2. **Course length:** 231/249 lessons (TypingClub has 684). Is that a good v1, or should sections be trimmed or expanded?
3. **Star formula and accuracy caps:** the exact thresholds are ours; the handbook only says "speed + accuracy".
4. **Arabic rendering plan:** per-letter spans vs word-level spans; any pitfalls we have missed?
5. **Stack:** SPA + IndexedDB first, backend later. Any reason to add a backend earlier?
6. **Content quality:** native-speaker review of the Arabic word list, sentences and tricky-word groups before launch.
