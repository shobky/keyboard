# Plan 007: Switchable themes (Serika dark, Light, High contrast) and a lesson text-size setting

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src/index.css app/index.html app/src/main.tsx app/src/features/player/OnScreenKeyboard.tsx app/src/features/player/TypingText.tsx`
> Plan 005 is a prerequisite: confirm `app/src/settings/schema.ts` and `app/src/features/settings/fields.ts` exist. For other files, compare the excerpts below; on an unexplained mismatch, STOP.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: LOW
- **Depends on**: plans/005-settings-page-and-model.md
- **Category**: direction / a11y
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The only theme is "serika dark". Its secondary text colour `--sub #646669` on `--bg #323437` has a contrast ratio of **2.17:1**, and the error red `#ca4754` on the background is **2.70:1**. WCAG AA requires 4.5:1 for normal text. The grey is used for the pending lesson text, labels and hints. This low contrast is the intended MonkeyType look, so **the default must not change**. The spec instead promises a light theme and a high-contrast theme, plus "font-size options (5 sizes)". The colour tokens are already CSS variables, so switching themes is cheap. The only hard-coded colours are the on-screen keyboard's finger colours and the `theme-color` meta tag.

## Current state

- `app/src/index.css:1-14`:
  ```css
  @import 'tailwindcss';
  /* "serika dark"-style tokens (docs/product-spec.md §Themes). */
  @theme {
    --color-bg: #323437;
    --color-main: #e2b714;
    --color-sub: #646669;
    --color-sub-alt: #2c2e31;
    --color-text: #d1d0c5;
    --color-error: #ca4754;
    --color-error-extra: #7e2a33;
    --font-mono: 'Roboto Mono', ui-monospace, monospace;
    --font-arabic: 'Vazirmatn', 'Roboto Mono', sans-serif;
  }
  ```
  Tailwind v4 turns each `--color-x` into utilities such as `bg-x` and `text-x` that read `var(--color-x)` at runtime. Overriding the variable on `<html>` therefore re-themes the whole app.
- `app/src/features/player/OnScreenKeyboard.tsx:6-9`:
  ```ts
  const FINGER_COLOR: Record<Finger, string> = {
    'L-pinky': '#c678dd', 'L-ring': '#61afef', 'L-middle': '#98c379', 'L-index': '#e5c07b',
    'R-index': '#e5c07b', 'R-middle': '#98c379', 'R-ring': '#61afef', 'R-pinky': '#c678dd', thumb: '#646669',
  };
  ```
  used as `style={{ borderBottomColor: FINGER_COLOR[k.finger] }}` (line 18).
- `app/index.html:6`: `<meta name="theme-color" content="#323437" />`
- `app/src/features/player/TypingText.tsx:29`: `className={\`select-none leading-[1.9] ${rtl ? 'text-4xl' : 'text-3xl'}\`}` (Arabic 2.25rem, Latin 1.875rem).
- `app/src/main.tsx` imports fonts and `index.css`, then renders `<App />`.
- Settings (after plan 005): `app/src/settings/schema.ts` (`Settings`, `DEFAULTS`, `CHOICES`, `sanitizeSettings`), `app/src/features/settings/fields.ts` (`FIELD_GROUPS`; the `choice` variant has a `key` union to widen). The store `useSettings` is a zustand store persisted to `localStorage`, which hydrates synchronously when the module loads, so `useSettings.getState()` is valid before the first render.
- Conventions: pure modules + tests next to them; strict TS; < 150 lines per file.

### Palettes to use (contrast verified for this plan)

| token | serika-dark (default, unchanged) | light | high-contrast |
|---|---|---|---|
| bg | `#323437` | `#f4f1ea` | `#000000` |
| main | `#e2b714` | `#7f5a00` | `#ffd60a` |
| sub | `#646669` | `#625f59` | `#a8a8a8` |
| sub-alt | `#2c2e31` | `#ebe7de` | `#1a1a1a` |
| text | `#d1d0c5` | `#2b2a27` | `#ffffff` |
| error | `#ca4754` | `#b3261e` | `#ff6b6b` |
| error-extra | `#7e2a33` | `#f1c4c0` | `#8b1e1e` |
| finger-pinky | `#c678dd` | `#8e44ad` | `#ff79ff` |
| finger-ring | `#61afef` | `#1f6fb2` | `#5cc8ff` |
| finger-middle | `#98c379` | `#3c8d2f` | `#7dff7d` |
| finger-index | `#e5c07b` | `#b07d00` | `#ffd60a` |
| finger-thumb | `#646669` | `#8a877f` | `#a8a8a8` |

Measured ratios: light sub/bg 5.64, main/bg 5.53, text/bg 12.7, error/bg 5.79. High-contrast sub/bg 8.83, main/bg 14.9, error/bg 7.57, text/bg 21.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |
| Build | `npm run build` | exit 0 |

## Scope

**In scope**:
- `app/src/theme/themes.ts`, `themes.test.ts`, `contrast.ts`, `contrast.test.ts`, `applyTheme.ts` (create)
- `app/src/index.css` (add finger tokens only), `app/src/main.tsx`, `app/index.html` (no change needed beyond confirming the meta exists)
- `app/src/features/player/OnScreenKeyboard.tsx`, `TypingText.tsx`
- `app/src/settings/schema.ts`, `schema.test.ts`, `app/src/features/settings/fields.ts`

**Out of scope**:
- Changing any serika-dark value.
- A "follow the system light/dark" option (later; note it in the maintenance notes).
- Letter-state classes in `index.css` (`.ch-*`): they already use variables.

## Git workflow

Branch `advisor/007-themes`; commits like `feat(theme): theme registry with contrast tests`, `feat(settings): theme and text size`.

## Steps

### Step 1: Contrast helper (pure)

`app/src/theme/contrast.ts`: `export const contrastRatio = (hexA: string, hexB: string): number`, using WCAG relative luminance. For each channel `c = v/255`, `lin = c <= 0.03928 ? c/12.92 : ((c+0.055)/1.055)**2.4`; `L = 0.2126 R + 0.7152 G + 0.0722 B`; ratio `= (max+0.05)/(min+0.05)`. Accept `#rrggbb` only.
Tests: `contrastRatio('#000000', '#ffffff')` ≈ 21 (toBeCloseTo 1 digit); `contrastRatio('#646669', '#323437')` ≈ 2.17 (toBeCloseTo 1 digit); symmetric.

**Verify**: `npm --prefix app test -- contrast` → pass.

### Step 2: Theme registry (pure)

`app/src/theme/themes.ts`:
```ts
export type ThemeId = 'serika-dark' | 'light' | 'high-contrast';
export type Theme = { readonly id: ThemeId; readonly name: string; readonly colors: Readonly<Record<ThemeToken, string>> };
export type ThemeToken = 'bg' | 'main' | 'sub' | 'sub-alt' | 'text' | 'error' | 'error-extra'
  | 'finger-pinky' | 'finger-ring' | 'finger-middle' | 'finger-index' | 'finger-thumb';
export const THEMES: readonly Theme[] = [ … ];  // values from the table above, in that order
export const THEME_IDS: readonly ThemeId[];
export const themeById = (id: string): Theme  // unknown id → serika-dark
```
Tests in `themes.test.ts`:
- `themeById('nope').id === 'serika-dark'`;
- serika-dark colours equal the current `index.css` values (guards the default);
- for `light` and `high-contrast`: `text`, `sub`, `main`, `error` each have `contrastRatio(x, bg) >= 4.5`, and `contrastRatio(bg, main) >= 4.5` (bg-coloured text on main-coloured buttons).

**Verify**: `npm --prefix app test -- themes` → pass.

### Step 3: Finger tokens in CSS

In `index.css` `@theme`, add the five `--color-finger-*` tokens with the serika-dark values. Tailwind v4 may leave out theme variables that no utility class uses, and these are referenced only from inline styles. If `getComputedStyle(document.documentElement).getPropertyValue('--color-finger-index')` is empty in the browser, declare them in a plain `:root { … }` block instead of `@theme`. Either way `applyTheme` sets every token on `<html>`, so themes still work. In `OnScreenKeyboard.tsx`, replace the hex map with a map from `Finger` to `var(--color-finger-pinky)` / `ring` / `middle` / `index` / `thumb` (left and right share a token, as today).

**Verify**: `npm run typecheck` → exit 0; `grep -n "#[0-9a-fA-F]\{6\}" app/src/features/player/OnScreenKeyboard.tsx` → no matches.

### Step 4: Apply a theme (edge module)

`app/src/theme/applyTheme.ts`: `export const applyTheme = (theme: Theme, root: HTMLElement = document.documentElement): void`. It sets `root.style.setProperty(\`--color-${token}\`, value)` for every token, sets `root.dataset.theme = theme.id`, and updates `document.querySelector('meta[name="theme-color"]')`'s `content` to `colors.bg`. This file is a side-effect edge, so it gets no unit test (there is no DOM test environment).

In `main.tsx`, **before** `createRoot(...)`: `applyTheme(themeById(useSettings.getState().theme))`, then `useSettings.subscribe((s, prev) => { if (s.theme !== prev.theme) applyTheme(themeById(s.theme)); })`. This prevents a flash of the default theme on load.

### Step 5: Settings `theme` and `textSize`

Follow plan 005's recipe in `schema.ts`:
- `theme: ThemeId`, default `'serika-dark'`, `CHOICES.theme = THEME_IDS`;
- `textSize: 'xs' | 's' | 'm' | 'l' | 'xl'`, default `'m'`, `CHOICES.textSize = ['xs', 's', 'm', 'l', 'xl']`.
Add `schema.test.ts` cases: invalid theme → default; `textSize: 'xl'` kept.
In `fields.ts`, widen the `choice` key union to `'layoutMode' | 'theme' | 'textSize'` and add, in the `display` group: a choice `theme` "Theme" (options from `THEMES` → `{ value: id, label: name }`) and a choice `textSize` "Lesson text size" (labels "Extra small", "Small", "Medium", "Large", "Extra large").

**Verify**: `npm --prefix app test -- schema` → pass; `npm run typecheck` → exit 0.

### Step 6: Text size in the player

In `TypingText.tsx`, take a `size` prop and render with an inline `fontSize`. Put the scale in a small exported pure function in the same file or `app/src/features/player/textSize.ts`: `textSizeRem(size, rtl)` = base (`rtl ? 2.25 : 1.875`) × `{ xs: 0.7, s: 0.85, m: 1, l: 1.2, xl: 1.4 }[size]`. Test it (`m` + rtl → 2.25; `xl` + ltr → 2.625). Drop the `text-4xl`/`text-3xl` classes. Pass `size={settings.textSize}` from `Player.tsx`.

**Verify**: `npm run typecheck` → exit 0; `npm --prefix app test` → pass.

### Step 7: Manual check (if a browser is available)

`npm run dev` → `/settings`: switching the theme instantly recolours the page, the on-screen keyboard's finger stripes and the browser tab colour. The choice survives a reload with no flash. Text size changes the lesson text only.

## Test plan

`contrast.test.ts`, `themes.test.ts` (contrast gate for new themes), `schema.test.ts` (2 cases), text-size scale test.

## Done criteria

- [ ] `npm run typecheck`, `npm --prefix app test`, `npm run build` all exit 0
- [ ] `themes.test.ts` asserts AA contrast for `light` and `high-contrast`
- [ ] `grep -n "#323437" app/src/theme/themes.ts` → 1+ match (default preserved)
- [ ] No hex colours left in `OnScreenKeyboard.tsx`
- [ ] `plans/README.md` updated

## STOP conditions

- Changing `--color-main` on `<html>` in DevTools does **not** recolour `bg-main` elements, i.e. Tailwind inlined the values. Report this; do not switch to `@theme inline` or rewrite the classes.
- `useSettings.getState().theme` is undefined at startup, i.e. hydration is async in this zustand version. Report it rather than adding a timeout.

## Maintenance notes

- New themes must pass the contrast test. Add them to `THEMES` and they appear in settings automatically.
- A "system" theme (follow `prefers-color-scheme`) can be added later as a `ThemeId` resolved in `applyTheme`.
- Plan 009 (motion) and plan 008 (sound) must use theme tokens, not hex, for any new colours (confetti included).
