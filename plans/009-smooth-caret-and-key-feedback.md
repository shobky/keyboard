# Plan 009: A smooth RTL-aware caret and on-screen key feedback

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/features/player/TypingText.tsx app/src/features/player/OnScreenKeyboard.tsx app/src/features/player/Player.tsx app/src/index.css`
> Plans 001 and 002 are prerequisites and will have changed `Player.tsx`, `state.ts` and `index.css`. Confirm `keyForText` exists and `charStatus` can return `'current-error'`. Re-read the four files before editing.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED (DOM measurement in RTL; the Arabic-joining constraint)
- **Depends on**: plans/001-ligature-aware-key-guide.md, plans/002-wrong-key-feedback.md
- **Category**: direction (motion / wow)
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The "caret" today is an underline on the current letter, so it jumps from letter to letter. The spec asks for a caret that "advances right-to-left [for Arabic] and a smooth transition". This is the single most noticeable polish in MonkeyType-style apps. The on-screen keyboard also gives no physical feedback: a wrong key does nothing there. After this plan:
- a thin caret glides between letters (RTL-aware), blinks while idle, and turns red on a missed letter;
- the expected key on the on-screen keyboard briefly shakes when the learner misses it.

## Hard constraints (read before writing code)

1. **Per-letter spans carry colour only.** `app/src/index.css:29`: "Spans carry colour only (no margin, padding or transform) so Arabic letters keep joining." Adding `transform`, `animation`, `display:inline-block`, `margin` or `padding` to any letter span breaks Arabic contextual shaping (letters stop joining). The caret must be a **separate absolutely positioned element** in the text container. You may add `data-i` attributes to letter spans; attributes don't affect shaping.
2. **Motion budget:** each transition ≤ 150 ms; nothing may block typing; respect `prefers-reduced-motion: reduce` (no glide, no blink, no shake).
3. Animate with `transform` and `opacity` only (compositor-friendly).

## Current state

- `app/src/features/player/TypingText.tsx` (48 lines): renders words as `<bdi className="whitespace-nowrap">` of per-letter `<span className={classFor(...)}>` and spaces as `<span>`. The container is `<div dir={rtl ? 'rtl' : 'ltr'} lang=… className="select-none leading-[1.9] …">`. Each letter's absolute index is `token.start + j`; a space's index is `token.start`.
- `app/src/index.css` `.ch-current` adds `text-decoration: underline 3px var(--color-main)`. After plan 002, `.ch-current-error` is red with a red underline.
- `app/src/engine/state.ts`: `cursorOf(state)`, `isFinished(state)`, `charStatus(state, i)`.
- `app/src/features/player/OnScreenKeyboard.tsx`: `Key` component per physical key; `target?.key.code === k.code` marks the active key (`bg-main text-bg`). Keys are `<div>`s with `transition-colors duration-100`. They are not text, so transforms are fine here.
- `Player.tsx` passes `target={keyForText(…)}` to `OnScreenKeyboard` (after plan 001) and `state` to `TypingText`.
- Error count is derivable: `state.keystrokes.filter((k) => !k.ok).length`.
- Conventions: pure functions + tests next to them (no DOM test environment, so test the geometry maths as pure functions); strict TS; files < 150 lines.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |
| Dev | `npm run dev` | http://localhost:5173 |

## Scope

**In scope**:
- `app/src/features/player/caret.ts` + `caret.test.ts` (create, pure geometry)
- `app/src/features/player/Caret.tsx` (create), `useCaret.ts` (create)
- `app/src/features/player/TypingText.tsx`, `OnScreenKeyboard.tsx`, `Player.tsx`
- `app/src/index.css` (caret, blink and shake keyframes; remove the underline from `.ch-current` / `.ch-current-error` and keep their colours)

**Out of scope**:
- Results-screen animations, confetti and focus mode (plan 010).
- Engine changes.
- A windowed/scrolling text view: the longest lesson is 195 characters, so it isn't needed yet.

## Git workflow

Branch `advisor/009-caret`; commits like `feat(player): smooth caret`, `feat(player): shake the expected key on a miss`.

## Steps

### Step 1: Pure caret geometry

`app/src/features/player/caret.ts`:
```ts
export type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
export type CaretPos = { readonly x: number; readonly y: number; readonly height: number };
/**
 * Caret position relative to the container. The caret sits at the inline-start edge of the current
 * letter: its left edge in LTR, its right edge in RTL. When the text is finished (no current letter),
 * pass the last letter and `after = true` to put the caret at its inline-end edge.
 */
export const caretPos = (letter: Box, container: Box, rtl: boolean, after: boolean): CaretPos
/** Glide only along a line; jump when the caret changes line. */
export const shouldGlide = (prev: CaretPos | null, next: CaretPos): boolean
```
Maths: `startEdge = rtl ? letter.left + letter.width : letter.left`, `endEdge = rtl ? letter.left : letter.left + letter.width`, `x = (after ? endEdge : startEdge) - container.left`, `y = letter.top - container.top`, `height = letter.height`. `shouldGlide` is `prev !== null && Math.abs(prev.y - next.y) < 1`.
Tests: LTR start edge; RTL start edge is the right edge; `after` in both directions; `shouldGlide` same line true, new line false, `null` false.

**Verify**: `npm --prefix app test -- caret` → pass.

### Step 2: Index letters

In `TypingText.tsx`, add `data-i={absoluteIndex}` to every letter span and space span. No class or style changes on spans. Give the container `className="relative …"` (positioning context) and a `ref` (`forwardRef`, or a `containerRef` prop; React 19 also accepts `ref` as a plain prop).

### Step 3: `useCaret` + `Caret`

`useCaret(containerRef, cursor, finished, rtl)` in `useCaret.ts`:
- in `useLayoutEffect` (deps: cursor, finished, rtl), find `container.querySelector(\`[data-i="${finished ? cursor - 1 : cursor}"]\`)`; if it is missing, hide the caret. Otherwise compute `caretPos(span.getBoundingClientRect(), container.getBoundingClientRect(), rtl, finished)` and store `{ pos, glide: shouldGlide(prevPos, pos) }` in state;
- recompute on container resize (`ResizeObserver`) and after fonts load (`document.fonts.ready.then(...)`);
- track `idle`: true 600 ms after the last cursor change (one `setTimeout`, cleared on change and unmount).

`Caret.tsx`: `<span aria-hidden="true" className={\`caret ${glide ? 'caret-glide' : ''} ${idle ? 'caret-idle' : ''} ${error ? 'caret-error' : ''}\`} style={{ transform: \`translate(${x}px, ${y}px)\`, height }} />`. Render it as a **direct child of the `TypingText` container `<div>`** (e.g. its first child), never inside a `<bdi>` word or between letter spans, where it would split a word and break Arabic shaping. Pass `error = charStatus(state, cursor) === 'current-error'`. If `getBoundingClientRect` returns a zero-height box for a space at a line wrap, fall back to the previous letter with `after = true`.

### Step 4: CSS

In `index.css`:
```css
.caret { position: absolute; top: 0; left: 0; width: 3px; margin-left: -1.5px; border-radius: 2px;
         background: var(--color-main); pointer-events: none; }
.caret-error { background: var(--color-error); }
@media (prefers-reduced-motion: no-preference) {
  .caret-glide { transition: transform 90ms ease-out; }
  .caret-idle { animation: caret-blink 1s step-end infinite; }
  .shake { animation: shake 150ms ease-in-out; }
}
@keyframes caret-blink { 50% { opacity: 0; } }
@keyframes shake { 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
```
Remove the `text-decoration`/`text-underline-offset` lines from `.ch-current` and `.ch-current-error`; keep their `color` (the colour still marks the current letter for users with motion or caret issues).

**Verify**: `npm run typecheck` → exit 0; `grep -n "transform\|animation" app/src/index.css | grep "\.ch-"` → no matches.

### Step 5: Shake the expected key on a miss

`OnScreenKeyboard` gets a new prop `missTick: number` (the error count). For the active key, render the `Key` with React `key={\`${k.code}:${missTick}\`}` and add the `shake` class when `missTick > 0`. Remounting restarts the CSS animation. Only the active key remounts. In `Player.tsx`, pass `missTick={state.keystrokes.filter((k) => !k.ok).length}`.

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → pass.

### Step 6: Manual check (browser required)

`npm run dev`:
- English lesson: the caret glides left to right, jumps (doesn't slide diagonally) to the next line, and blinks when you stop.
- Arabic lesson (`/learn/ar`, emulate layout if needed): the caret starts at the **right** of the first letter and glides leftward. **Letters are still joined**: compare with the same lesson on the base commit; words must look identical.
- Wrong key: the caret turns red and the highlighted key shakes once.
- With OS "reduce motion" on (or DevTools → Rendering → `prefers-reduced-motion: reduce`): no glide, blink or shake; the caret still moves.
- Resize the window mid-lesson: the caret stays on the right letter.

## Test plan

`caret.test.ts` (Step 1). DOM behaviour is covered by the manual check. If Playwright exists by then (roadmap M1 "left" item), add a screenshot test for an Arabic lesson with the caret.

## Done criteria

- [ ] `npm run typecheck` and `npm --prefix app test` exit 0
- [ ] `caret.test.ts` exists with ≥ 6 cases
- [ ] No `.ch-*` rule in `index.css` contains `transform`, `animation`, `margin`, `padding` or `display`
- [ ] `grep -n "prefers-reduced-motion" app/src/index.css` → the caret/shake rules are inside it
- [ ] `plans/README.md` updated

## STOP conditions

- Arabic letters render disconnected after your change (any word looks different from the base commit). Revert the TypingText span changes and report.
- `getBoundingClientRect` on letter spans inside `<bdi>` gives wrong boxes in RTL (the caret is visibly off by a whole letter). Report with a screenshot; do not switch to word-level spans on your own.
- `Player.tsx` or `TypingText.tsx` would exceed 150 lines; split first, and stop if you can't split cleanly.

## Maintenance notes

- If a windowed/scrolling text view is added (practice mode, M4), `useCaret` must also account for the container's scroll offset.
- The `missTick` remount trick depends on the error count only increasing within an attempt (it never decreases: backspace doesn't remove keystrokes).
