# Plan 001: The on-screen keyboard highlights the لا key (KeyB) for "لا" once it is taught

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/features/player/keyGuide.ts app/src/features/player/keyGuide.test.ts app/src/features/player/Player.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The app is an Arabic-first touch-typing tutor. On the Arabic PC-101 layout the physical `B` key (`KeyB`) types the two-letter ligature **لا** in one keystroke. Lesson text stores it as two code points (`ل` + `ا`), and the on-screen keyboard picks the key to highlight **one code point at a time**. So in lesson 102 "Meet لا" (`ar.bottom.g4-intro-KeyB`, text `لا لا لا …`) the guide lights up `G` (ل) and then `H` (ا) — the exact opposite of what the lesson teaches — and it keeps doing that in every later lesson. After this plan, once `KeyB` is in the lesson's unlocked keys, the guide highlights `B` whenever the next two characters are `لا`.

## Current state

- `app/src/features/player/keyGuide.ts` — pure helpers that map a character to the physical key + Shift side.
  ```ts
  // keyGuide.ts:9-16
  /** The physical key (and Shift, if any) that produces `ch` on this layout. */
  export const keyFor = (layout: Layout, ch: string | undefined): KeyTarget | null => {
    if (ch === undefined) return null;
    const base = layout.keys.find((k) => k.base === ch);
    if (base) return { key: base, shift: null };
    const shifted = layout.keys.find((k) => k.shift === ch);
    return shifted ? { key: shifted, shift: shiftFor(shifted.finger) } : null;
  };
  ```
- `app/src/features/player/Player.tsx:49-51` — the only caller that drives the on-screen keyboard:
  ```tsx
  settings.showKeyboard && (
    <OnScreenKeyboard layout={layout} target={keyFor(layout, state.expected[cursor])} hold={lesson.hold} />
  )
  ```
  `state.expected` is the lesson text split by code points (`Array.from(text)`), so `لا` is two slots.
- Layout facts (`content/layouts/ar-101.json`):
  - `KeyG`: base `ل`, shift `لأ`; `KeyT`: base `ف`, shift `لإ`; `KeyB`: base `لا`, shift `لآ`.
  - Multi-code-point outputs (`لا`, `لأ`, `لإ`, `لآ`) are the "ligature keys".
- Lesson facts (`content/courses/ar.json`, generated): each lesson has `allowedKeys` (bare codes like `"KeyB"`, unlocked unshifted keys) and `allowedShift` (bare codes like `"KeyH"`, keys whose Shift layer is unlocked). **No course ever unlocks Shift on `KeyG`, `KeyT` or `KeyB`**, so `لأ / لإ / لآ` are always taught as two keystrokes (`ل`, then Shift+H for `أ`, …). Only the unshifted `KeyB` → `لا` case changes behaviour today; the code must still handle shifted ligatures generically so it works if a course unlocks them later.
- The engine already accepts one `لا` keystroke advancing the cursor by 2 (`app/src/engine/reduce.ts:16-24`), so only the guide is wrong.
- Conventions (`CLAUDE.md`): pure functions, immutable data, strict TS (no `any`, no non-null `!`), a `*.test.ts` next to each pure module, files < 150 lines. Test style exemplar: `app/src/features/player/keyGuide.test.ts` (imports the real layout JSON via `@content/layouts/ar-101.json`).

## Commands you will need

| Purpose   | Command (from repo root)            | Expected on success |
|-----------|-------------------------------------|---------------------|
| Install   | `npm run app:install`               | exit 0 (skip if `app/node_modules` exists) |
| Typecheck | `npm run typecheck`                 | exit 0, no output errors |
| Unit tests| `npm --prefix app test`             | all pass |
| One file  | `npm --prefix app test -- keyGuide` | all pass |

## Scope

**In scope** (the only files you should modify):
- `app/src/features/player/keyGuide.ts`
- `app/src/features/player/keyGuide.test.ts`
- `app/src/features/player/Player.tsx` (one call site)

**Out of scope** (do NOT touch):
- `content/**` and `scripts/**` — the course is correct; generated files must never be hand-edited.
- `app/src/engine/**` — the engine already handles the ligature correctly.
- `LessonIntro.tsx` — it reads `newKeys` directly and already names `KeyB` correctly.

## Git workflow

- Branch: `advisor/001-ligature-key-guide`
- Conventional commit, e.g. `fix(player): highlight the لا key once it is unlocked`
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Add `keyForText` to `keyGuide.ts`

Add an exported pure function below `keyFor`:

```ts
type Unlocked = { readonly allowedKeys: readonly string[]; readonly allowedShift: readonly string[] };

/**
 * The key for the next character(s) of the text. Prefers an unlocked ligature key (e.g. KeyB for لا)
 * whose output matches the upcoming characters; otherwise falls back to the single next character.
 */
export const keyForText = (layout: Layout, upcoming: readonly string[], unlocked: Unlocked): KeyTarget | null
```

Behaviour:
1. If `upcoming` is empty → `null`.
2. Collect candidates: for each `k` in `layout.keys`:
   - if `Array.from(k.base).length > 1` and `unlocked.allowedKeys.includes(k.code)` and `upcoming` starts with `Array.from(k.base)` → candidate `{ key: k, shift: null, length }`;
   - if `Array.from(k.shift).length > 1` and `unlocked.allowedShift.includes(k.code)` and `upcoming` starts with `Array.from(k.shift)` → candidate `{ key: k, shift: shiftFor(k.finger), length }`.
3. Return the candidate with the greatest `length` (as a `KeyTarget`, without the length), or `keyFor(layout, upcoming[0])` when there is none.

Keep it immutable (no mutation of inputs) and under ~20 lines; a small helper `startsWith(upcoming, chars)` is fine. Do not change `keyFor`.

**Verify**: `npm run typecheck` → exit 0.

### Step 2: Use it in `Player.tsx`

Replace `keyFor(layout, state.expected[cursor])` with
`keyForText(layout, state.expected.slice(cursor, cursor + 3), lesson)` (a `Lesson` has `allowedKeys` and `allowedShift`, so it satisfies `Unlocked`). Update the import (`keyFor` may become unused in `Player.tsx` — remove it from the import if so; `noUnusedLocals` is on).

**Verify**: `npm run typecheck` → exit 0.

### Step 3: Tests

In `keyGuide.test.ts` add `describe('keyForText', …)` with these cases (use the existing `ar` / `en` constants):
- `لا` with `KeyB` unlocked → `{ key: { code: 'KeyB' }, shift: null }`.
- `لا` with `KeyB` **not** in `allowedKeys` → `KeyG` (falls back to `ل`).
- `لأ` with `allowedShift` not containing `KeyG` → `KeyG`, shift `null` (the `ل` alone).
- `لأ` with `allowedShift: ['KeyG']` → `KeyG` with shift `'ShiftRight'` (KeyG is a left-index key, so the opposite hand's Shift is right).
- A plain letter (`['ب']`) → `KeyF`.
- Empty `upcoming` → `null`.
- `لا` at the end of the text (`upcoming = ['ل', 'ا']`, only 2 items) still → `KeyB`.

**Verify**: `npm --prefix app test -- keyGuide` → all pass, 7 new tests.

### Step 4: Manual check (optional, if a browser is available)

`npm run dev`, open `http://localhost:5173/learn/ar/ar.bottom.g4-intro-KeyB`: the highlighted key is the bottom-row key labelled `لا` (physical B), not `ل`.

## Test plan

Covered in Step 3. Pattern: existing `describe('keyFor', …)` block in `keyGuide.test.ts`.

## Done criteria

- [ ] `npm run typecheck` exits 0
- [ ] `npm --prefix app test` exits 0, including the 7 new `keyForText` tests
- [ ] `grep -n "keyFor(layout, state.expected" app/src/features/player/Player.tsx` → no matches
- [ ] `git status` shows only the 3 in-scope files changed (plus `plans/README.md`)
- [ ] `plans/README.md` status row updated

## STOP conditions

- `Player.tsx` no longer calls `keyFor(layout, state.expected[cursor])` (drift).
- `ar-101.json` no longer has `"base": "لا"` on `KeyB`.
- A test for `لا` with `KeyB` unlocked still returns `KeyG` after your change twice — report rather than special-casing Arabic letters.

## Maintenance notes

- Plan 006 (shift-side enforcement) and plan 009 (smooth caret / key-press animation) call `keyForText`; keep its signature stable.
- If a future course unlocks Shift on `KeyG/KeyT/KeyB`, this code already prefers the ligature; the content validator must then allow those ligatures in text.
