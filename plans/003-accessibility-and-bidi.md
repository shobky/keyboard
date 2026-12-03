# Plan 003: Results are announced, focus is visible, and mixed Arabic/English text renders in the right order

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/features app/src/ui`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none (if plan 002 landed first, just keep its changes)
- **Category**: a11y / bug
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The product spec promises keyboard-only navigation, visible focus rings and `aria-live` announcements for results. Today:
1. Results are rendered inside a **newly mounted** `aria-live` section. Screen readers usually ignore live regions that appear already filled, so the result is never announced.
2. `aria-label` sits on role-less elements (ignored by assistive tech).
3. Results buttons and the settings pills have no visible focus style.
4. Headings put Arabic inside English (LTR) text without bidi isolation. The title "Meet لا · تعرّف على لا" is visibly scrambled in lesson 102.
5. `lang="ar"` is hard-coded on characters that may be English. The browser then picks the Arabic font (Vazirmatn) for English letters and reports the wrong language to screen readers.
6. The document `<title>` never changes between pages, so screen-reader users get no page-change cue.

## Current state

Files and exact locations:

- `app/src/features/player/Results.tsx`
  - `:13-21` star row: `<div className="text-4xl tracking-widest" aria-label={`${n} of 5 stars`}>` (no role).
  - `:49` `<section className="fade-in flex flex-col items-center gap-6 text-center" aria-live="polite">` — this section mounts only when the lesson finishes.
  - `:59-66` missed letters: `<span key={ch} lang="ar" className="mx-1 text-error">` — always `ar`, even in the English course.
  - `:68-72` three `<button>`s with no `focus-visible` class.
- `app/src/features/player/Player.tsx:39-47` renders `<Results …/>` when done. It has `course.language` available.
- `app/src/features/player/TypingText.tsx:26-31`: `<div dir=… lang=… className=… aria-label="Lesson text">` (no role).
- `app/src/features/player/LessonPage.tsx:42-44`:
  ```tsx
  <h1 className="mb-2 text-2xl text-text">
    {lesson.title.en} <span lang="ar" className="text-sub">· {lesson.title.ar}</span>
  </h1>
  ```
  and `:35-37` the back link `← {sectionOf(course, lesson.id)?.title.en}` (no focus style).
- `app/src/features/course/CourseMap.tsx:39-41`:
  ```tsx
  <h2 className="mb-3 text-lg text-text">
    {section.title.en} <span lang="ar" className="text-sub">· {section.title.ar}</span>
  </h2>
  ```
- `app/src/features/player/LessonIntro.tsx:16` and `:26` — `<span lang="ar" …>` around the key character, for both courses. `layout.language` (`'ar' | 'en'`) is available.
- `app/src/ui/SettingsBar.tsx:11` `const pill = (on: boolean) => \`rounded px-2 py-1 ${…}\`` — no focus style.
- `app/src/features/player/WrongLayoutBanner.tsx:8` button — no focus style.
- The existing focus style to copy is in `app/src/features/home/Home.tsx:17`: `focus-visible:outline-2 focus-visible:outline-main`.
- React 19 is installed (`app/package.json`): a `<title>` element rendered anywhere in a component is hoisted into `<head>` automatically.
- Tailwind v4 utility `sr-only` is available.
- Conventions: pure functions with tests next to them (`*.test.ts`), strict TS, files < 150 lines. Test exemplar: `app/src/engine/stats.test.ts` / `reduce.test.ts`. There is **no** DOM/component test setup (no jsdom, no testing-library), so put logic in pure `.ts` modules and test those. Do not add a component-testing stack in this plan.

## Commands you will need

| Purpose   | Command (repo root)     | Expected |
|-----------|-------------------------|----------|
| Typecheck | `npm run typecheck`     | exit 0 |
| Tests     | `npm --prefix app test` | all pass |
| Dev server| `npm run dev`           | serves http://localhost:5173 |

## Scope

**In scope**:
- `app/src/features/player/Results.tsx`, `Player.tsx`, `TypingText.tsx`, `LessonPage.tsx`, `LessonIntro.tsx`, `WrongLayoutBanner.tsx`
- `app/src/features/player/announce.ts` (create) + `announce.test.ts` (create)
- `app/src/features/course/CourseMap.tsx`
- `app/src/ui/SettingsBar.tsx`

**Out of scope**:
- Colour contrast / themes (plan 007). Translating UI strings (plan 010). Do not change wording beyond what is listed here.
- `index.css` letter classes.

## Git workflow

- Branch `advisor/003-a11y-bidi`; commits like `fix(a11y): announce lesson results through a persistent live region`.

## Steps

### Step 1: Pure announcement text

Create `app/src/features/player/announce.ts`:
```ts
import type { StarResult, Stats } from '../../engine';
/** One sentence for screen readers when a lesson ends. */
export const resultAnnouncement = (stats: Stats, grade: StarResult | null): string
```
Rules: WPM and accuracy rounded to integers, e.g.
- graded & passed: `"Lesson complete. 3 of 5 stars. 24 words per minute, 96% accuracy."`
- graded & not passed: `"Not passed yet. 4 words per minute, 71% accuracy. Press Tab to retry."`
- ungraded (intro): `"Done. 18 words per minute, 100% accuracy."`
Append `" Platinum."` when `grade.platinum`.

Create `announce.test.ts` covering the four variants.

**Verify**: `npm --prefix app test -- announce` → 4 pass.

### Step 2: Persistent live region in `Player.tsx`

In `Player.tsx` render, always (not conditionally), as the last child:
```tsx
<p role="status" aria-live="polite" className="sr-only">{done ? announcement : ''}</p>
```
where `announcement = resultAnnouncement(live, lesson.scored && lesson.targets ? computeStars(live, lesson.targets) : null)` (import `computeStars` from `../../engine`). Remove `aria-live="polite"` from the `<section>` in `Results.tsx:49`.

**Verify**: `npm run typecheck` → exit 0.

### Step 3: Roles and labels

- `Results.tsx` star row: add `role="img"` next to the existing `aria-label`; add `aria-hidden="true"` to each `★` span.
- `TypingText.tsx`: add `role="group"` to the container that carries `aria-label="Lesson text"`.

**Verify**: `npm run typecheck` → exit 0.

### Step 4: Focus rings

Add `focus-visible:outline-2 focus-visible:outline-main` (plus `focus-visible:outline-offset-2` for filled buttons) to:
- the three Results buttons,
- `pill()` in `SettingsBar.tsx`,
- the WrongLayoutBanner button,
- the back link in `LessonPage.tsx:35`.

**Verify**: `grep -c "focus-visible:outline-main" app/src/features/player/Results.tsx` → `3`.

### Step 5: Bidi isolation and correct `lang`

- `LessonPage.tsx` h1 and `CourseMap.tsx` h2: wrap each title in `<bdi>`:
  ```tsx
  <bdi>{lesson.title.en}</bdi> <span className="text-sub">· <bdi lang="ar">{lesson.title.ar}</bdi></span>
  ```
  (same shape for `section.title`). The `en` titles themselves contain Arabic letters (e.g. "Meet لا"), which is why the English part needs its own `<bdi>` too.
- `LessonIntro.tsx:16` and `:26`: replace `lang="ar"` with `lang={layout.language}`.
- `Results.tsx`: add a prop `lang: string`; use it instead of `lang="ar"` on the missed-letter spans; pass `lang={course.language}` from `Player.tsx`.

**Verify**: `npm run typecheck` → exit 0; `grep -n 'lang="ar"' app/src/features/player/LessonIntro.tsx app/src/features/player/Results.tsx` → no matches.

### Step 6: Page titles

Render a React 19 `<title>` element:
- `CourseMap.tsx` (inside `CourseMapFor`, once loaded): `<title>{`${course.title.en} · keyboard`}</title>`
- `LessonPage.tsx` (once the lesson is found): `<title>{`${lesson.n}. ${lesson.title.en} · keyboard`}</title>`

**Verify**: `npm run typecheck` → exit 0. If a browser is available: open `/learn/ar/ar.bottom.g4-intro-KeyB`, `document.title` starts with `102.`.

### Step 7: Manual check (if a browser is available)

- `/learn/ar/ar.bottom.g4-intro-KeyB`: heading reads `Meet لا · تعرّف على لا` in logical order (English part on the left, Arabic part after the dot).
- Finish an English lesson, press Tab repeatedly: every focused button shows a yellow outline.

## Test plan

- `announce.test.ts` (Step 1): passed / not passed / ungraded / platinum.
- Everything else is markup; covered by typecheck and the manual check.

## Done criteria

- [ ] `npm run typecheck` exits 0
- [ ] `npm --prefix app test` exits 0 (4 new tests)
- [ ] `grep -n 'aria-live' app/src/features/player/Results.tsx` → no matches; `grep -n 'aria-live' app/src/features/player/Player.tsx` → 1 match
- [ ] `grep -n 'lang="ar"' app/src/features/player/LessonIntro.tsx app/src/features/player/Results.tsx` → no matches
- [ ] Only in-scope files changed; `plans/README.md` updated

## STOP conditions

- The excerpts don't match (drift).
- React's `<title>` hoisting does not work with the installed React version (typecheck error on `<title>` children or title doesn't update) — skip Step 6 and report.
- Any change would require touching `index.css` `.ch-*` classes.

## Maintenance notes

- Plan 010 (localization) will route all these strings (including `resultAnnouncement`) through the i18n dictionary — keep the strings in one place (`announce.ts`) so it is easy.
- Any future component that puts Arabic inside English text must use `<bdi>`.
