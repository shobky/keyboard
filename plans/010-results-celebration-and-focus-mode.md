# Plan 010: Stars animate in, 5 stars throws confetti, and the chrome fades away while typing (focus mode)

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/features/player/Results.tsx app/src/ui/Shell.tsx app/src/features/player/useTyping.ts app/src/index.css`
> Earlier plans (003, 006, 008) may have changed `Results.tsx` and `useTyping.ts`; that's expected. Re-read the files before editing. Stop only if the star row or the Shell header no longer exist.

## Status

- **Priority**: P3
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none strictly. Best after plan 007 (theme tokens for confetti colours) and plan 008 (the chime plays at the same moment).
- **Category**: direction (motion / wow)
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The results screen is static: five `★` characters appear at once. The spec calls for stars that "animate in", confetti on 5 stars, and a **focus mode** ("while typing, chrome (nav, bars) fades out; moving the mouse brings it back"), which is one of the spec's five product principles ("Beautiful and calm"). These are the moments that make a 10-minute session feel rewarding (roadmap M3 "done when").

## Constraints

- Motion ≤ 150 ms per feedback element (staggered sequences are fine), never blocks input, and respects `prefers-reduced-motion: reduce`: show the final state instantly with no confetti.
- Colours come from theme CSS variables (`var(--color-main)`, `var(--color-finger-*)` if plan 007 landed, else `--color-main`/`--color-error`/`--color-text`), never hex.
- Randomness is injected (`rng`) in pure code (CLAUDE.md).
- Never put transforms on lesson-text letter spans. That isn't relevant here, but don't touch `TypingText`.

## Current state

- `app/src/features/player/Results.tsx:13-21`:
  ```tsx
  const Stars = ({ n }: { n: number }) => (
    <div className="text-4xl tracking-widest" aria-label={`${n} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? 'text-main' : 'text-sub-alt'}>★</span>
      ))}
    </div>
  );
  ```
  (Plan 003 may have added `role="img"` and `aria-hidden` on the spans; keep them.) `grade` comes from `computeStars(stats, targets)` (`{ stars, passed, platinum }`).
- `app/src/ui/Shell.tsx`: `<header className="mb-10 flex items-center justify-between gap-4">` containing the logo link and `<SettingsBar />`. `<main>` holds the `<Outlet />`.
- `app/src/features/player/useTyping.ts`: the keydown handler; a keystroke has been accepted when it reaches `setState(next)`.
- `app/src/index.css` has a `.fade-in` animation inside `@media (prefers-reduced-motion: no-preference)`. Follow that pattern.
- Zustand is already a dependency (`app/src/settings/store.ts` is an example store).
- Conventions: pure functions + tests next to them; strict TS; < 150 lines per file.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |

## Scope

**In scope**:
- `app/src/features/player/Results.tsx`, `useTyping.ts`
- `app/src/features/player/confetti.ts` + `confetti.test.ts` (create), `Confetti.tsx` (create)
- `app/src/ui/focus.ts` (create: tiny zustand store), `app/src/ui/Shell.tsx`
- `app/src/index.css` (keyframes inside the reduced-motion media query)

**Out of scope**:
- Sounds (plan 008), caret (plan 009), the text itself.
- Badges, XP and streak animations (those features don't exist yet).

## Git workflow

Branch `advisor/010-celebrate-focus`; commits like `feat(results): animate stars and confetti`, `feat(ui): focus mode`.

## Steps

### Step 1: Star pop-in

In `Results.tsx` `Stars`, give each **earned** star the class `star-pop` and `style={{ animationDelay: \`${(i - 1) * 90}ms\` }}`. In `index.css`, inside `@media (prefers-reduced-motion: no-preference)`:
```css
.star-pop { display: inline-block; animation: star-pop 140ms ease-out backwards; }
@keyframes star-pop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
```
(`backwards` keeps the star hidden during its delay.)

**Verify**: `npm run typecheck` → exit 0.

### Step 2: Confetti (pure)

`app/src/features/player/confetti.ts`:
```ts
export type Piece = { readonly dx: number; readonly dy: number; readonly rot: number; readonly delay: number;
                      readonly color: string; readonly size: number };
export const CONFETTI_COLORS = ['var(--color-main)', 'var(--color-text)', 'var(--color-error)'] as const;
export const confettiPieces = (rng: () => number, n: number, colors: readonly string[] = CONFETTI_COLORS): readonly Piece[]
```
Each piece: `dx` in [-220, 220] px, `dy` in [-260, -120] px (burst upward), `rot` in [-540, 540] deg, `delay` in [0, 120] ms, `size` in [6, 10] px, `color` = `colors[Math.floor(rng() * colors.length)]`. If plan 007 landed, add the finger variables to `CONFETTI_COLORS`.
Tests with a seeded rng (e.g. a simple LCG defined in the test): `n` pieces returned; every value within its range; the same seed gives the same output; `rng = () => 0` and `() => 0.999` stay in range.

**Verify**: `npm --prefix app test -- confetti` → pass.

### Step 3: `Confetti.tsx`

A component rendered by `Results` only when `grade?.stars === 5` **and** `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is false. It renders an `aria-hidden` absolutely positioned, `pointer-events-none` container centred over the stars, with 40 `<span>`s. Each span sets CSS custom properties `--dx --dy --rot` plus `animationDelay`, `width/height = size`, `background = color`. In `index.css` (inside the no-preference media query):
```css
.confetti-piece { position: absolute; left: 50%; top: 50%; border-radius: 2px;
  animation: confetti 1100ms cubic-bezier(.2,.7,.4,1) forwards; }
@keyframes confetti {
  0% { transform: translate(0,0) rotate(0); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(var(--dx), calc(var(--dy) + 180px)) rotate(var(--rot)); opacity: 0; }
}
```
Generate pieces once per mount with `useMemo(() => confettiPieces(Math.random, 40), [])`. `Math.random` is acceptable here because this is the component edge. Unmount the container after 1300 ms (`setTimeout` in an effect, cleared on unmount). `Results`' wrapper `<section>` needs `relative`.

**Verify**: `npm run typecheck` → exit 0.

### Step 4: Focus mode store

`app/src/ui/focus.ts`:
```ts
import { create } from 'zustand';
type Focus = { readonly typing: boolean; readonly setTyping: (typing: boolean) => void };
export const useFocus = create<Focus>()((set) => ({ typing: false, setTyping: (typing) => set({ typing }) }));
```
(Not persisted.)

### Step 5: Wire focus mode

- `useTyping.ts`: after an accepted keystroke, call `useFocus.getState().setTyping(true)` (`getState`, so the hook doesn't re-render). When the lesson finishes (`isFinished(next)`), and on unmount (effect cleanup), call `setTyping(false)`.
- `Shell.tsx`: read `const typing = useFocus((s) => s.typing)`. Add `transition-opacity duration-300` to the header, plus `opacity-0 pointer-events-none` when `typing`. Add a `mousemove` listener (in an effect) that calls `setTyping(false)`. Also listen for `focusin` on the header (keyboard users tabbing into it) and clear typing then. Note: plan 006 makes Tab restart the lesson once typing has started, so the `focusin` path mainly covers the time before the first keystroke.
- Reduced motion: the opacity change still happens, but `transition-opacity` must sit inside a `motion-safe:` variant (`motion-safe:transition-opacity`).

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → pass.

### Step 6: Manual check (browser required)

- Finish a lesson with ≥ 1 star: the earned stars pop in one after another (~0.5 s total).
- Get 5 stars (an intro-level English lesson typed carefully, or temporarily lower the targets in DevTools by editing state: **do not edit `content/`**): confetti bursts and fades within ~1.3 s.
- Start typing: the header fades out; move the mouse: it comes back; finish: it comes back.
- With reduced motion on: no pop and no confetti; the header simply hides and shows.

## Test plan

`confetti.test.ts` (Step 2). The rest is covered by the manual check.

## Done criteria

- [ ] `npm run typecheck` and `npm --prefix app test` exit 0
- [ ] `grep -n "star-pop\|confetti" app/src/index.css` → all keyframe users sit inside `@media (prefers-reduced-motion: no-preference)`
- [ ] `grep -n "#[0-9a-fA-F]\{6\}" app/src/features/player/confetti.ts app/src/features/player/Confetti.tsx` → no matches
- [ ] `plans/README.md` updated

## STOP conditions

- The header fade interferes with keyboard navigation (focus lands in an invisible header and stays invisible). Report rather than removing the `focusin` handling.
- Confetti causes visible jank while the results keys are pressed quickly (Enter right after finishing). Report it; don't add libraries.

## Maintenance notes

- Badge and streak celebrations (M3) should reuse `confettiPieces` and the `useFocus` store.
- If an attempt-playback view is added, focus mode should stay off during playback.
