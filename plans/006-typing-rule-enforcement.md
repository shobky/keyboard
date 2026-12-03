# Plan 006: The player enforces the typing rules: no auto-repeat, no focus leaks, R to retry, optional opposite-hand Shift

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/input app/src/engine app/src/features/player app/src/settings app/src/features/settings`
> Plans 001 and 005 are prerequisites and **will** have changed some of these files. Confirm that `keyForText` exists in `keyGuide.ts` and `schema.ts` exists in `app/src/settings/`. For other files, compare the excerpts below; on an unexplained mismatch, STOP.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: MED (touches the keystroke hot path; well covered by pure tests)
- **Depends on**: plans/001-ligature-aware-key-guide.md (`keyForText`), plans/005-settings-page-and-model.md (settings schema + fields)
- **Category**: bug / rule enforcement
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The player is lenient in four ways that break the product's own rules (`docs/product-spec.md`):
1. **Auto-repeat counts as typing.** Holding a key fires repeated `keydown` events with `event.repeat === true`. Each one is scored: a held key produces a burst of errors, or skips ahead in free mode.
2. **Tab and Enter leak during a lesson.** The adapter ignores them without `preventDefault`. Tab moves focus to the header, and Enter then activates whatever is focused (e.g. navigates away mid-lesson). The spec says Tab retries.
3. **`R` doesn't retry on the results screen**, though the spec says "`Tab`/`R` retries".
4. **The opposite-hand Shift rule is only shown, never checked.** Touch typing's core Shift habit (left-hand letters use right Shift, and vice versa) can't be practised, because any Shift works. This plan adds it as an **opt-in** setting (default off) that counts a correct character typed with the wrong-side Shift as an error.

## Current state

- `app/src/input/adapter.ts:5-12, 36-42`:
  ```ts
  export type KeyLike = {
    readonly key: string; readonly code: string; readonly shiftKey: boolean;
    readonly ctrlKey: boolean; readonly metaKey: boolean; readonly altKey: boolean;
  };
  …
  export const toInput = (e: KeyLike, mode: LayoutMode, layout: Layout, t: number): KeyInput | null => {
    if (isShortcut(e)) return null;
    if (e.key === 'Backspace') return { type: 'backspace', t };
    const ch = mode === 'emulated' ? fromLayout(e, layout) : fromKey(e, layout);
    return ch ? { type: 'char', ch: normalizeInput(ch), t } : null;
  };
  ```
- `app/src/engine/types.ts:2`: `export type KeyInput = { type: 'char'; ch: string; t: number } | { type: 'backspace'; t: number };`
- `app/src/engine/reduce.ts:16-24` (`typeChars`): `const ok = input.length > 0 && target.join('') === ch;`. Correct input advances; wrong input records an error and, with `blockOnError`, stays put.
- `app/src/features/player/useTyping.ts` (43 lines): one `window` `keydown` listener. It reads `ref.current`, calls `toInput`, then `preventDefault` **only when `input` is non-null**, runs wrong-layout detection on the first keystroke, then `reduce`. Signature: `useTyping(text, layout, settings)`.
- `app/src/features/player/Results.tsx:31-42`:
  ```ts
  const actions: Record<string, () => void> = { Enter: onNext, Tab: onRetry, Escape: onMap };
  const onKeyDown = (e: KeyboardEvent) => { const action = actions[e.key]; if (!action) return; e.preventDefault(); action(); };
  ```
  Note: on an Arabic OS layout the physical R key produces `ق`, so detect R by `e.code === 'KeyR'`, never `e.key`.
- `app/src/features/player/keyGuide.ts`: `KeyTarget = { key: LayoutKey; shift: 'ShiftLeft' | 'ShiftRight' | null }`. After plan 001, `keyForText(layout, upcoming, { allowedKeys, allowedShift })` returns the key and the Shift side for the next character(s).
- `Player.tsx` receives `onRetry` and the `lesson` (which has `allowedKeys`/`allowedShift`).
- After plan 005: settings type, defaults, `CHOICES` and `sanitizeSettings` live in `app/src/settings/schema.ts`. Page fields live in `app/src/features/settings/fields.ts` (`FIELD_GROUPS`, group `typing`). To add a setting, follow the "How later plans add a setting" note in plan 005: type + default, a schema test case, and a field entry.
- Test exemplars: `app/src/input/adapter.test.ts` (has an `ev(key, code, mods)` helper), `app/src/engine/reduce.test.ts`.
- Conventions: pure functions + tests next to them; strict TS (no `any`, no `!`); files < 150 lines. Split hooks rather than growing `useTyping.ts` past ~80 lines.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |
| Lint (if plan 004 landed) | `npm run lint` | exit 0 |

## Scope

**In scope**:
- `app/src/input/adapter.ts`, `adapter.test.ts`
- `app/src/input/lessonKeys.ts` + `lessonKeys.test.ts` (create)
- `app/src/input/shiftRule.ts` + `shiftRule.test.ts` (create)
- `app/src/engine/types.ts`, `reduce.ts`, `reduce.test.ts`
- `app/src/features/player/useTyping.ts`, `useHeldShift.ts` (create), `Player.tsx`, `Results.tsx`
- `app/src/settings/schema.ts`, `schema.test.ts`, `app/src/features/settings/fields.ts`

**Out of scope**:
- Anchor-lesson "hold F/J" enforcement (rejected: a held key auto-repeats, and the lesson means *resting* the finger, not pressing).
- Sounds or animations for rule violations (plans 008/009).

## Git workflow

Branch `advisor/006-typing-rules`; one commit per step group, e.g. `fix(input): ignore key auto-repeat`, `feat(player): Tab restarts and R retries`, `feat(engine): optional opposite-hand Shift rule`.

## Steps

### Step 1: Ignore auto-repeat (except Backspace)

In `adapter.ts` add `readonly repeat: boolean` to `KeyLike`. In `toInput`, after the Backspace line, return `null` when `e.repeat` is true. Holding Backspace keeps deleting, as people expect. In `adapter.test.ts`, give the `ev` helper `repeat: false` by default and add tests:
- repeated `'ب'`/`KeyF` (`{ repeat: true }`) → `null` in native and emulated mode;
- repeated Backspace → `{ type: 'backspace' }`.

**Verify**: `npm --prefix app test -- adapter` → all pass (3 new).

### Step 2: Lesson-time key actions (pure)

Create `app/src/input/lessonKeys.ts`:
```ts
export type LessonKeyAction = 'restart' | 'swallow' | null;
/** Keys that must not leak out of a running lesson. Before the first keystroke Tab still moves focus (keyboard users). */
export const lessonKeyAction = (e: Pick<KeyLike, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>, started: boolean): LessonKeyAction
```
Rules: if not `started` → `null`. If any of ctrl/meta/alt → `null`. `Tab` → `'restart'`; `Enter` → `'swallow'`; else `null`.

And `resultKeyAction(e: Pick<KeyLike, 'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey'>): 'next' | 'retry' | 'map' | null`. Ctrl/Meta/Alt → `null` (so Ctrl+R still reloads). `Enter` → next; `Tab` or `code === 'KeyR'` → retry; `Escape` → map.

Tests in `lessonKeys.test.ts`: every branch above, including an Arabic `R` (`key: 'ق', code: 'KeyR'`) → `'retry'` and `Ctrl+R` → `null`.

**Verify**: `npm --prefix app test -- lessonKeys` → all pass.

### Step 3: Wire them in

- `useTyping.ts`: add a 4th parameter `onRestart: () => void`. In the handler, **after** the existing `if (isFinished(current)) return;` line and before `toInput`, compute `lessonKeyAction(e, current.keystrokes.length > 0)`. The order matters: on the results screen `Results` owns Tab/Enter, and running this check before the finished-guard would fire retry or next twice. For `'restart'`: `preventDefault()` and call `onRestart()`. For `'swallow'`: `preventDefault()`. In both cases return.
- `Player.tsx`: pass `onRetry` as `onRestart`.
- `Results.tsx`: replace the `actions[e.key]` lookup with `resultKeyAction(e)` mapped to `onNext`/`onRetry`/`onMap`.

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → all pass.

### Step 4: Engine accepts a rule-broken keystroke

`types.ts`: char variant becomes `{ type: 'char'; ch: string; t: number; ruleBroken?: boolean }`. `reduce.ts` `typeChars`: take the flag and use `const ok = !ruleBroken && input.length > 0 && target.join('') === ch;`. Thread it through from `reduce` (`input.ruleBroken`).
Tests in `reduce.test.ts`:
- `'ب'` with `ruleBroken: true`, BLOCK mode → cursor stays 0, `errors` `{ ب: 1 }`, keystroke `ok: false`;
- same in FREE mode → slot 0 is `'wrong'`.

**Verify**: `npm --prefix app test -- reduce` → all pass (2 new).

### Step 5: Shift-side rule (pure)

Create `app/src/input/shiftRule.ts`:
```ts
export type HeldShift = { readonly left: boolean; readonly right: boolean };
export const NO_SHIFT: HeldShift = { left: false, right: false };
/** Track which physical Shift keys are down. */
export const nextHeldShift = (held: HeldShift, code: string, down: boolean): HeldShift
/** True when the next key needs a Shift side, only the other side is held. */
export const breaksShiftRule = (target: KeyTarget | null, held: HeldShift): boolean
```
`nextHeldShift`: `ShiftLeft` → set `left`; `ShiftRight` → set `right`; any other code → same object. `breaksShiftRule`: `false` if `!target?.shift`. Required `ShiftLeft` → true iff `held.right && !held.left`. Required `ShiftRight` → true iff `held.left && !held.right`. If neither side is held (e.g. CapsLock, sticky keys), return `false`: never punish what we can't see.
Tests: both sides; both held → false; none held → false; target without shift → false; `nextHeldShift` press/release; unrelated code returns the same reference.

**Verify**: `npm --prefix app test -- shiftRule` → all pass.

### Step 6: Setting `strictShift`

Following plan 005's recipe: add `strictShift: boolean` (default `false`) to `Settings`/`DEFAULTS` in `schema.ts`, add a `schema.test.ts` case, and add a toggle to the `typing` group in `fields.ts`: label "Enforce the opposite-hand Shift", hint "Capital letters and Shift symbols only count when typed with the Shift key on the other hand."

**Verify**: `npm --prefix app test -- schema` → all pass.

### Step 7: Track Shift and apply the rule

Create `app/src/features/player/useHeldShift.ts`: a hook that returns a `RefObject<HeldShift>`. It adds `keydown`/`keyup` listeners on `window` that update the ref through `nextHeldShift(ref.current, e.code, e.type === 'keydown')`, and a `blur` listener that resets it to `NO_SHIFT`. Clean up on unmount.

In `useTyping.ts`: accept the lesson's unlocked keys (pass `lesson` from `Player`, typed as `{ allowedKeys; allowedShift }`). After computing `input` and before the wrong-layout check: when `settings.strictShift` and `input.type === 'char'`, compute `target = keyForText(layout, current.expected.slice(cursor, cursor + 3), lesson)`. If `breaksShiftRule(target, held.current)`, use `{ ...input, ruleBroken: true }` and set a new state `shiftHint: ShiftSide | null` to `target.shift`. Otherwise set it to `null`. Return `shiftHint` from the hook. If the file grows past ~80 lines, move the rule check into a small pure helper in `shiftRule.ts`.

In `Player.tsx`, when `shiftHint` is set, show a line under the text: `Use the {shiftHint === 'ShiftLeft' ? 'left' : 'right'} Shift key.` (`text-sm text-error`, `role="status"`).

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → all pass.

### Step 8: Manual check (if a browser is available)

`npm run dev` and an English Shift lesson (`/learn/en`, section "Shift"):
- strict off: any Shift works.
- strict on (via `/settings`): `F` typed with the left Shift → error plus the hint "Use the right Shift key"; with the right Shift → accepted.
- Mid-lesson Tab restarts. Enter does nothing. On results, `R` retries (also with an Arabic OS layout), and Ctrl+R reloads the page.
- Holding `f` in a lesson registers one keystroke.

## Test plan

New pure tests: adapter (3), lessonKeys (~10), reduce (2), shiftRule (~7), schema (1). Patterns: `adapter.test.ts`, `reduce.test.ts`.

## Done criteria

- [ ] `npm run typecheck` exits 0; `npm --prefix app test` exits 0 with the new tests
- [ ] `grep -n "e.repeat" app/src/input/adapter.ts` → 1 match
- [ ] `grep -n "KeyR" app/src/input/lessonKeys.ts` → 1+ match
- [ ] `grep -n "strictShift" app/src/settings/schema.ts app/src/features/settings/fields.ts` → matches in both
- [ ] `wc -l app/src/features/player/useTyping.ts` < 100
- [ ] `plans/README.md` updated

## STOP conditions

- `keyForText` (plan 001) or `app/src/settings/schema.ts` (plan 005) does not exist. Execute those first.
- On the dev machine, Shift `keyup` events stop arriving after Alt-Tab, and the `blur` reset doesn't fix it. Report it rather than adding timers.
- Any existing `reduce.test.ts` case changes outcome.

## Maintenance notes

- `ruleBroken` is a general hook for future rules (e.g. "no looking" modes). Keep the engine unaware of *which* rule.
- Plan 008 can play the error sound for `ruleBroken` keystrokes through the same path as other errors.
- If attempts are stored later (M2), a wrong-Shift error is recorded as an ordinary error for that character.
