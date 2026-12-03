# Plan 005: A `/settings` page backed by a validated, extensible settings model

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/settings app/src/ui app/src/App.tsx app/src/features/player/Player.tsx`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1 (it unblocks plans 006, 007, 008, 009 and 010)
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none (plan 004 is recommended first so this code is linted)
- **Category**: direction / tech-debt
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

All settings live as pills in the header (`SettingsBar`). The header has room for about four. The next plans add sound, theme, font size, interface language and a strict-Shift rule, and the product spec already defines a `/settings` route. There is a second problem: persisted settings are trusted blindly. Zustand's `persist` shallow-merges whatever is in `localStorage`, so a stale or hand-edited value (e.g. `layoutMode: "foo"`) flows straight into the typing engine. After this plan there is:
1. One typed source of truth for settings: type, defaults, allowed values and a pure `sanitizeSettings`.
2. A declarative list of fields that the `/settings` page renders, so each later plan adds a setting by adding **one entry** to the list.
3. A quieter header: quick toggles for layout emulation and keyboard, plus a link to the settings page.

## Current state

- `app/src/settings/store.ts` (whole file, 18 lines):
  ```ts
  import { create } from 'zustand';
  import { persist } from 'zustand/middleware';
  import type { LayoutMode } from '../input/adapter';

  export type Settings = {
    readonly layoutMode: LayoutMode;
    readonly blockOnError: boolean;
    readonly backspace: boolean;
    readonly showKeyboard: boolean;
  };

  type SettingsStore = Settings & { readonly set: (patch: Partial<Settings>) => void };

  const DEFAULTS: Settings = { layoutMode: 'native', blockOnError: true, backspace: true, showKeyboard: true };

  // localStorage until M2 moves settings into IndexedDB (Dexie).
  export const useSettings = create<SettingsStore>()(
    persist((set) => ({ ...DEFAULTS, set: (patch) => set(patch) }), { name: 'keyboard.settings' }),
  );
  ```
- `app/src/ui/SettingsBar.tsx` (46 lines) renders `emulate layout` + toggles `stop on error`, `backspace`, `keyboard` as `<button aria-pressed>` pills. It blurs each button after a click (`blurAfter`) because the lesson player listens to `keydown` on `window`, and a focused button would be re-pressed by Space while typing. **Keep that behaviour for anything left in the header.**
- `app/src/ui/Shell.tsx` puts `<SettingsBar />` in the header next to the logo link.
- `app/src/App.tsx` routes: `/`, `learn/:course`, `learn/:course/:lessonId`, `*`.
- `app/src/features/player/Player.tsx:30-36` always shows the live stats row (`wpm`, `%`, `cursor/length`). The spec lists "live WPM/accuracy" as an optional setting.
- `useSettings()` consumers: `Player.tsx`, `SettingsBar.tsx`, `useTyping.ts` (receives a `Settings` object).
- Conventions: pure modules + `*.test.ts` next to them; strict TS; files < 150 lines; immutable data; there is no component-test setup (test pure `.ts` only). Exemplar test: `app/src/features/player/keyGuide.test.ts`.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |
| Lint (if plan 004 landed) | `npm run lint` | exit 0 |
| Dev | `npm run dev` | http://localhost:5173 |

## Scope

**In scope**:
- `app/src/settings/schema.ts` (create), `app/src/settings/schema.test.ts` (create), `app/src/settings/store.ts`
- `app/src/features/settings/fields.ts` (create), `app/src/features/settings/SettingsPage.tsx` (create)
- `app/src/ui/SettingsBar.tsx`, `app/src/ui/Shell.tsx` (only if needed for the link), `app/src/App.tsx`
- `app/src/features/player/Player.tsx` (honour `liveStats`)

**Out of scope**:
- Moving settings to IndexedDB/Dexie (that's M2).
- Adding theme, sound, language, font-size or strict-Shift settings. Later plans add those. Only `liveStats` is added here, as the worked example.

## Git workflow

- Branch `advisor/005-settings-page`; commits like `feat(settings): validated settings schema` and `feat(settings): settings page`.

## Steps

### Step 1: `schema.ts` — type, defaults, allowed values, sanitizer

Create `app/src/settings/schema.ts`:
```ts
import type { LayoutMode } from '../input/adapter';

export type Settings = {
  readonly layoutMode: LayoutMode;
  readonly blockOnError: boolean;
  readonly backspace: boolean;
  readonly showKeyboard: boolean;
  readonly liveStats: boolean;
};

export const DEFAULTS: Settings = {
  layoutMode: 'native', blockOnError: true, backspace: true, showKeyboard: true, liveStats: true,
};

/** Allowed values for every non-boolean setting. Booleans are checked by type. */
export const CHOICES = { layoutMode: ['native', 'emulated'] } as const satisfies Partial<Record<keyof Settings, readonly string[]>>;

/**
 * Keep only known keys with valid values; anything missing or invalid falls back to `base`.
 * `base` is the store's current state during hydration, so a computed initial value (e.g. a detected
 * language) survives when nothing is persisted.
 */
export const sanitizeSettings = (raw: unknown, base: Settings = DEFAULTS): Settings
```
Implementation rule for `sanitizeSettings`: if `raw` is not a non-null object → `base`. Otherwise build a new object key by key from `base`: for a key listed in `CHOICES`, accept the raw value only if it is one of the allowed strings; for any other key, accept the raw value only if `typeof raw[key] === typeof base[key]`. Unknown keys are dropped. No `any`: index the raw object as `Record<string, unknown>`. A typed loop over `Object.keys(base) as (keyof Settings)[]` with a small `pick` helper is fine. Keep it under ~25 lines.

Create `schema.test.ts`:
- `sanitizeSettings(undefined)`, `null`, `'x'` → `DEFAULTS`
- `{ layoutMode: 'emulated' }` → defaults with `layoutMode: 'emulated'`
- `{ layoutMode: 'foo', backspace: 'yes' }` → `DEFAULTS` (invalid values dropped)
- `{ liveStats: false, extra: 1 }` → defaults with `liveStats: false`, and no `extra` key
- `sanitizeSettings(undefined, { ...DEFAULTS, backspace: false })` → keeps `backspace: false` (base wins when nothing is stored)
- the input object is not mutated (`Object.freeze` it first)

**Verify**: `npm --prefix app test -- schema` → 6 pass.

### Step 2: Use the schema in `store.ts`

Rewrite `store.ts` to import `Settings`, `DEFAULTS`, `sanitizeSettings` from `./schema`, and **re-export** `type Settings` (existing imports `from '../settings/store'` must keep working). Pass `persist` options:
```ts
{ name: 'keyboard.settings', merge: (persisted, current) => ({ ...current, ...sanitizeSettings(persisted, current) }) }
```
Keep the comment about Dexie.

Two facts about the installed zustand v5 `persist` (`app/node_modules/zustand/esm/middleware.mjs`, `hydrate`) that make this exact shape necessary:
- **Do not add `version`.** Existing users' storage has `version: 0`. A different `version` without a `migrate` function makes zustand log "couldn't be migrated" and discard the stored settings, so every user would lose e.g. `layoutMode: 'emulated'`. `sanitizeSettings` already handles schema changes, so no version bump is needed.
- **`merge` is also called when storage is empty** (with `persisted === undefined`). That's why `current` is passed as `base`: otherwise hydration would reset any computed initial value to `DEFAULTS`.

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → all pass.

### Step 3: Declarative fields

Create `app/src/features/settings/fields.ts`:
```ts
import type { Settings } from '../../settings/schema';

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

export type Field =
  | { readonly kind: 'toggle'; readonly key: BoolKey; readonly label: string; readonly hint?: string }
  | { readonly kind: 'choice'; readonly key: 'layoutMode'; readonly label: string; readonly hint?: string;
      readonly options: readonly { readonly value: string; readonly label: string }[] };

export type FieldGroup = { readonly id: string; readonly title: string; readonly fields: readonly Field[] };

export const FIELD_GROUPS: readonly FieldGroup[] = [ … ];
```
Groups and entries:
- `typing` "Typing": choice `layoutMode` "Keyboard layout" (options `native` "Use my OS layout", `emulated` "Emulate the course layout on any keyboard"); toggle `blockOnError` "Stop on error" (hint "The caret waits until you type the right key."); toggle `backspace` "Allow backspace".
- `display` "Display": toggle `showKeyboard` "On-screen keyboard"; toggle `liveStats` "Live speed and accuracy".

When a later plan adds a choice setting, it widens the `key` union of the `choice` variant (e.g. `'layoutMode' | 'theme'`). Note this in a one-line comment above `Field`.

**Verify**: `npm run typecheck` → exit 0.

### Step 4: `SettingsPage.tsx`

Create `app/src/features/settings/SettingsPage.tsx` (< 100 lines). For each group: `<section>` with `<h2>`. For each field:
- `toggle` → `<label>` wrapping `<input type="checkbox" checked=… onChange=…>`, the label text, and the hint in `text-sub text-sm`.
- `choice` → `<fieldset>` with `<legend>` and one `<label><input type="radio" name={key} …/>…</label>` per option.
Read and write via `useSettings()` / `settings.set({ [key]: value })`. A TypeScript cast for the computed key is acceptable only through a narrow helper. Do **not** use `any`.
Style with the existing tokens: `text-text`, `text-sub`, `bg-sub-alt`, `accent-main` (Tailwind `accent-*` colours native checkboxes), `focus-visible:outline-2 focus-visible:outline-main`. Add `<title>Settings · keyboard</title>` (React 19 hoists it). Wrap the page in `<section className="fade-in">` like the other pages.

Register the route in `App.tsx`: `<Route path="settings" element={<SettingsPage />} />` (above the `*` route).

**Verify**: `npm run typecheck` → exit 0.

### Step 5: Slim the header

In `SettingsBar.tsx`, keep `emulate layout` and `keyboard` (same buttons, same `blurAfter`), remove `stop on error` and `backspace` from the header, and add a `<Link to="/settings">settings</Link>` styled like a pill (`rounded px-2 py-1 text-sub hover:text-text` plus the focus-visible classes). Links do not need `blurAfter`: the player calls `preventDefault` on Space, so a focused link cannot be activated by typing.

**Verify**: `npm run typecheck` → exit 0.

### Step 6: Honour `liveStats`

In `Player.tsx`, render the live stats row only when `settings.liveStats` is true. Keep the `cursor/length` progress visible either way: move it out of the conditional block.

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → all pass.

### Step 7: Manual check (if a browser is available)

`npm run dev`: the header shows `emulate layout · keyboard · settings`. `/settings` lists both groups. Toggling "Live speed and accuracy" off hides the WPM/accuracy row in a lesson and survives a reload. A value saved before this change (e.g. `emulate layout` on) is still on after the upgrade. In DevTools set `localStorage['keyboard.settings']` to `{"state":{"layoutMode":"foo"},"version":0}` and reload: the app still works, in native mode.

## Test plan

`schema.test.ts` (Step 1). Pattern: `keyGuide.test.ts`.

## Done criteria

- [ ] `npm run typecheck` exits 0; `npm --prefix app test` exits 0 (6 new tests)
- [ ] `grep -n "version" app/src/settings/store.ts` → no matches
- [ ] `grep -n "path=\"settings\"" app/src/App.tsx` → 1 match
- [ ] `grep -n "blockOnError\|backspace" app/src/ui/SettingsBar.tsx` → no matches
- [ ] `grep -n "sanitizeSettings" app/src/settings/store.ts` → 1+ match
- [ ] Every new file < 150 lines (`wc -l app/src/settings/*.ts app/src/features/settings/*`)
- [ ] `plans/README.md` updated

## STOP conditions

- The installed zustand `persist` does not accept `merge` (type error you cannot resolve without `any`), or the `hydrate` behaviour differs from the two facts in Step 2.
- Making `Field` type-safe needs more than one narrow cast. Report the shape you'd need instead of adding `any`.
- Another plan already created `/settings` (drift).

## Maintenance notes

- **How later plans add a setting:** (1) add the field and its default to `Settings`/`DEFAULTS` in `schema.ts`, plus `CHOICES` if it's a choice; (2) add a test case to `schema.test.ts`; (3) add an entry to `FIELD_GROUPS` (widen the `choice` key union if needed). Nothing else should change. Users with older stored settings get the new default automatically through `sanitizeSettings`.
- When M2 moves settings to Dexie, reuse `sanitizeSettings` at the storage boundary.
