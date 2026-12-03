# Plan 002: A wrong keystroke is visible immediately, even with "stop on error" on

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/engine/state.ts app/src/engine/reduce.test.ts app/src/index.css app/src/features/player/TypingText.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug (UX)
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

"Stop on error" (`blockOnError`) is the default setting. When the learner presses a wrong key, the engine records the error and keeps the cursor in place — but the current letter is drawn exactly as before (grey with a yellow underline). Nothing on screen changes except the accuracy number, so beginners don't realise they hit the wrong key, and the spec's promise that "wrong letters turn red" is broken in the default mode. After this plan, the current letter turns red (with a red underline) as soon as a wrong key is pressed at that position, and goes back to normal once the right key is typed.

## Current state

- `app/src/engine/state.ts:18-27` — renders a status per position:
  ```ts
  export type CharStatus = 'pending' | 'current' | 'correct' | 'corrected' | 'wrong';

  export const charStatus = (state: EngineState, i: number): CharStatus => {
    const cursor = cursorOf(state);
    if (i === cursor && !isFinished(state)) return 'current';
    if (i >= cursor) return 'pending';
    if (state.entered[i] !== state.expected[i]) return 'wrong';
    return state.flawed.includes(i) ? 'corrected' : 'correct';
  };
  ```
- `state.flawed` (see `app/src/engine/types.ts:13-14`) = "positions that saw at least one error, even if later corrected". With `blockOnError`, a wrong key at the cursor adds the cursor to `flawed` and does not advance (`app/src/engine/reduce.ts:26-33`). So "the cursor position is in `flawed`" means "the learner already missed this letter".
- `app/src/features/player/TypingText.tsx:16-19` turns a status into a class `ch-${status}`:
  ```ts
  const classFor = (state: EngineState, i: number, ch: string): string => {
    const status = charStatus(state, i);
    return ch === ' ' && status === 'wrong' ? 'ch-wrong bg-error-extra' : `ch-${status}`;
  };
  ```
- `app/src/index.css:29-38`:
  ```css
  /* Spans carry colour only (no margin, padding or transform) so Arabic letters keep joining. */
  .ch-pending { color: var(--color-sub); }
  ...
  .ch-current {
    color: var(--color-sub);
    text-decoration: underline 3px var(--color-main);
    text-underline-offset: 0.35em;
  }
  ```
- **Hard constraint** (docs/architecture.md, "Arabic rendering risks" #1): per-letter spans may change **colour / text-decoration / background only** — never margin, padding, transform or animation that moves them — or Arabic letters stop joining.
- Test exemplar: `app/src/engine/reduce.test.ts` (uses `typeAll`, `BLOCK`, `FREE` helpers).

## Commands you will need

| Purpose   | Command (repo root)               | Expected |
|-----------|-----------------------------------|----------|
| Typecheck | `npm run typecheck`               | exit 0 |
| Tests     | `npm --prefix app test`           | all pass |
| One file  | `npm --prefix app test -- reduce` | all pass |

## Scope

**In scope**:
- `app/src/engine/state.ts`
- `app/src/engine/reduce.test.ts`
- `app/src/index.css` (add one class)
- `app/src/features/player/TypingText.tsx` (only if the space handling needs the new status — see Step 3)

**Out of scope**:
- `reduce.ts` — engine behaviour does not change.
- Sounds, shake animations, on-screen key flashes — those are plans 008 and 009.

## Git workflow

- Branch `advisor/002-wrong-key-feedback`; commit e.g. `fix(player): show a missed letter in red while stop-on-error holds the caret`.

## Steps

### Step 1: New status `current-error`

In `state.ts` add `'current-error'` to `CharStatus` and return it when `i === cursor`, the lesson is not finished, and `state.flawed.includes(cursor)`. Otherwise keep the existing behaviour exactly.

**Verify**: `npm run typecheck` → exit 0.

### Step 2: Tests

In `reduce.test.ts` add:
- block mode, text `'بت'`, type `['ت']` → `charStatus(s, 0)` is `'current-error'`.
- then type `'ب'` → `charStatus(s, 0)` is `'corrected'` and `charStatus(s, 1)` is `'current'`.
- free mode, text `'بت'`, type `['ت']` → `charStatus(s, 1)` is `'current'` (an error at position 0 does not leak forward).
- Update the existing test "block-on-error keeps the cursor and marks the position corrected" only if it now fails (it shouldn't: it types the right key afterwards).

**Verify**: `npm --prefix app test -- reduce` → all pass, 3 new tests.

### Step 3: Style it

In `index.css`, after `.ch-current`, add:
```css
.ch-current-error {
  color: var(--color-error);
  text-decoration: underline 3px var(--color-error);
  text-underline-offset: 0.35em;
}
```
Colour/decoration only. For a missed **space** at the cursor, the letter is invisible, so in `TypingText.tsx` `classFor` also add `bg-error-extra` when `ch === ' '` and status is `'current-error'` (mirror the existing `'wrong'` branch).

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → all pass.

### Step 4: Manual check (if a browser is available)

`npm run dev` → `http://localhost:5173/learn/en/` → open lesson 2; press a wrong letter: the current letter turns red; press the right one: it turns yellow (`corrected`) and the caret moves on.

## Test plan

Step 2. Pattern: `reduce.test.ts` existing cases.

## Done criteria

- [ ] `npm run typecheck` exits 0
- [ ] `npm --prefix app test` exits 0 with 3 new tests
- [ ] `grep -n "ch-current-error" app/src/index.css` → 1 match
- [ ] `grep -nE "transform|margin|padding|animation" app/src/index.css` shows no new rule on any `.ch-*` class
- [ ] Only in-scope files changed; `plans/README.md` updated

## STOP conditions

- `charStatus` or `flawed` semantics differ from the excerpts.
- You find you need to change `reduce.ts` to make the tests pass.

## Maintenance notes

- Plan 009 replaces the underline "caret" with a moving caret element; it must keep `current-error` red colouring.
- Plan 008 adds an error sound on the same event; this plan is the visual half.
