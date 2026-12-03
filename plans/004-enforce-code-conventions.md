# Plan 004: CLAUDE.md conventions are checked by a linter and a formatter in CI

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- package.json app/package.json .github/workflows/ci.yml`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2 (do it early: every later plan then gets linted)
- **Effort**: S–M
- **Risk**: LOW (tooling only; the formatting commit is large but mechanical)
- **Depends on**: none
- **Category**: dx / rule enforcement
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

`CLAUDE.md` sets hard rules: small files (aim < 150 lines, split before ~200), strict TypeScript with no `any` and no non-null `!` (unless commented), no dead code. Today nothing checks any of them. The roadmap lists "ESLint + Prettier" as still to do. Agents and contributors write most of this code, so rules that live only in prose will drift. After this plan, `npm run lint` and `npm run format:check` enforce them locally and in CI.

**Tool choice (decided, do not revisit):** the app uses **TypeScript 7** (`"typescript": "^7.0.2"`, the native Go compiler). Its npm package no longer exports the classic JS compiler API (`require('typescript')` returns only `version`; the API is under `typescript/unstable/*`). `typescript-eslint` depends on that API, so ESLint with TypeScript support cannot work here. Use **oxlint** (Rust, its own TS parser, ESLint-compatible rule names) for linting and **Prettier** (bundles its own parser) for formatting. Both are dev-only dependencies with no runtime impact.

## Current state

- Root `package.json` scripts: `content:*`, `app:install`, `dev`, `test`, `typecheck`, `build`. It has no dependencies ("Requires Node ≥ 20 (no dependencies)" — README). **Keep the root dependency-free**: install tools in `app/`.
- `app/package.json` scripts: `dev`, `build`, `preview`, `typecheck` (`tsc -b`), `test` (`vitest run`).
- `.github/workflows/ci.yml` steps: Content → "Generated courses are committed" → `npm --prefix app ci` → Typecheck → Unit tests → Build.
- Existing code style (match it in the Prettier config): single quotes, semicolons, 2-space indent, trailing commas, lines up to ~120 chars (e.g. `app/src/features/player/Results.tsx:54` is ~125 chars), arrow-function components.
- Files to lint: `app/src/**/*.{ts,tsx}`, `app/vite.config.ts`, `scripts/**/*.mjs`.
- Files never to format or lint: `content/courses/*.json` (generated, byte-identical builds are checked in CI), `app/package-lock.json`, `docs/**`, `plans/**`, `**/dist`.
- Largest files today are ~125 lines (`scripts/lib/sections/keys.mjs`), so `max-lines: 200` should pass immediately.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Install app deps | `npm --prefix app install -D oxlint prettier` | exit 0, both added to `app/package.json` devDependencies |
| Lint | `npm run lint` (created in Step 2) | exit 0 |
| Format check | `npm run format:check` (Step 3) | exit 0 |
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm test` | all pass |
| Content | `npm run content` then `git diff --exit-code content/courses` | exit 0, no diff |

## Scope

**In scope**:
- `app/package.json`, `app/package-lock.json` (via npm install)
- `app/.oxlintrc.json` (create)
- `app/.prettierrc.json`, `.prettierignore` at repo root (create)
- Root `package.json` (scripts only)
- `.github/workflows/ci.yml`
- Formatting-only changes across `app/src/**` and `scripts/**` produced by `prettier --write` (Step 4), in their own commit
- `CLAUDE.md` — one line under "Engineering principles" pointing to `npm run lint` / `npm run format:check`

**Out of scope**:
- Any behavioural code change. If the linter reports a real issue (not formatting), fix only the trivial ones listed in Step 2; report the rest.
- `content/**` data files.

## Git workflow

- Branch `advisor/004-lint-format`.
- Commit 1: `chore(dx): add oxlint and prettier with CI gates` (configs, scripts, CI).
- Commit 2: `style: apply prettier` (mechanical formatting only — reviewers skip it).

## Steps

### Step 1: Install

`npm --prefix app install -D oxlint prettier`

**Verify**: `npx --prefix app oxlint --version` and `npx --prefix app prettier --version` both print a version.

### Step 2: oxlint config and script

Create `app/.oxlintrc.json`:
```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["typescript", "react", "jsx-a11y", "import"],
  "categories": { "correctness": "error" },
  "rules": {
    "max-lines": ["error", { "max": 200, "skipBlankLines": true, "skipComments": true }],
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "error",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "no-unused-vars": "error",
    "jsx-a11y/no-autofocus": "error"
  },
  "ignorePatterns": ["dist", "node_modules"]
}
```
Add to `app/package.json` scripts: `"lint": "oxlint -c .oxlintrc.json --deny-warnings src vite.config.ts ../scripts"`.
Add to root `package.json` scripts: `"lint": "npm --prefix app run lint"`.

Run `npm run lint`. Expected: it either passes or lists a small number of findings. Allowed fixes in this plan: an unused import/variable, or a missing hook dependency where adding it is obviously correct. Anything else → STOP and report the findings verbatim.

**Verify**: `npm run lint` → exit 0.

### Step 3: Prettier config and scripts

Create `app/.prettierrc.json`:
```json
{ "singleQuote": true, "semi": true, "trailingComma": "all", "printWidth": 120, "tabWidth": 2, "arrowParens": "always" }
```
Create root `.prettierignore`:
```
content/
docs/
plans/
**/dist/
**/node_modules/
app/package-lock.json
*.md
```
Add to `app/package.json` scripts:
`"format": "prettier --config .prettierrc.json --ignore-path ../.prettierignore --write src vite.config.ts ../scripts"` and
`"format:check": "prettier --config .prettierrc.json --ignore-path ../.prettierignore --check src vite.config.ts ../scripts"`.
Add root scripts `"format": "npm --prefix app run format"` and `"format:check": "npm --prefix app run format:check"`.

**Verify**: `npm run format:check` runs (it may exit non-zero now; that's expected before Step 4).

### Step 4: Apply formatting (separate commit)

Commit Steps 1–3 first. Then `npm run format`, then:

**Verify** (all must hold):
- `npm run format:check` → exit 0
- `npm run typecheck` → exit 0
- `npm test` → all pass
- `npm run content && git diff --exit-code content/courses` → exit 0 (formatting `scripts/` must not change the generated output)

Commit as `style: apply prettier`.

### Step 5: CI

In `.github/workflows/ci.yml`, after "Install app", add:
```yaml
      - name: Lint
        run: npm run lint
      - name: Format
        run: npm run format:check
```

**Verify**: `git diff .github/workflows/ci.yml` shows exactly those two steps added.

### Step 6: Document

In `CLAUDE.md` under "Engineering principles" add one bullet:
`- **Checked, not just written:** \`npm run lint\` (oxlint: max 200 lines per file, no \`any\`, no non-null \`!\`, hooks rules) and \`npm run format:check\` (Prettier) run in CI.`

## Test plan

No new unit tests; the gates themselves are the deliverable. Prove the max-lines rule works: temporarily create `app/src/tmp-long.ts` with 210 lines of `export const x0 = 0;` … and run `npm run lint` → it fails with `max-lines`; delete the file.

## Done criteria

- [ ] `npm run lint` exits 0
- [ ] `npm run format:check` exits 0
- [ ] `npm run typecheck` and `npm test` exit 0
- [ ] `npm run content && git diff --exit-code content/courses` exits 0
- [ ] `ci.yml` contains steps named `Lint` and `Format`
- [ ] Root `package.json` still has no `dependencies`/`devDependencies`
- [ ] `plans/README.md` updated

## STOP conditions

- oxlint rejects a rule name or plugin in the config (unknown rule error). Remove only that rule, note it in your report, and continue only if the remaining three core rules (`max-lines`, `typescript/no-explicit-any`, `typescript/no-non-null-assertion`) are accepted. If any of those three is rejected → STOP.
- `npm run lint` reports more than ~10 non-formatting findings, or any finding that needs a behavioural change.
- Formatting changes the generated courses (`git diff content/courses` non-empty).
- `typescript` in `app/package.json` is no longer major version 7 (then ESLint + typescript-eslint may be viable; report instead of choosing).

## Maintenance notes

- If TypeScript 7 later ships a stable JS API supported by typescript-eslint, type-aware rules (e.g. `no-floating-promises`) become possible; revisit then.
- `max-lines` is 200 (the hard limit in CLAUDE.md); 150 stays a review guideline.
