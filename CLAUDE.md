# CLAUDE.md

Working conventions for this repository. Read [`docs/product-spec.md`](docs/product-spec.md) and [`docs/architecture.md`](docs/architecture.md) first; the plan is in [`docs/roadmap.md`](docs/roadmap.md).

## Engineering principles

- **Senior-architect style:** clean, readable, standard software-engineering practice.
- **Small files.** Split code across files; avoid long files (aim for < 150 lines; split before ~200).
- **Prefer pure functions.** No hidden state; inject randomness (`rng`), time (`now`) and I/O. Side effects live at the edges (CLI scripts, React components, storage adapters).
- **TypeScript strict** in the app (no `any`, no non-null `!` without a comment). The content scripts are plain ESM `.mjs` with JSDoc where helpful.
- **Immutable data.** Return new objects; never mutate inputs.
- **Tests with the code.** Every pure module has a `*.test.mjs` / `*.test.ts` next to it.
- No dead code, no speculative abstractions, and comments only for *why*.
- **Checked, not just written:** `npm run lint` (oxlint: max 200 lines per file, no `any`, no non-null `!`, hooks rules) and `npm run format:check` (Prettier) run in CI.

## Content rules (important)

- All lesson text is **original or public domain**. Never copy TypingClub lesson text or MonkeyType code or word lists (MonkeyType is GPL-3.0). Ideas and structure are fine.
- `content/courses/*.json` is **generated**; never hand-edit it. Edit `content/words|texts|layouts` or `scripts/outlines/*.mjs`, then run:

  ```bash
  npm run content        # build -> validate -> test
  ```

- Commit the regenerated courses together with the change that caused them.
- Arabic text: no tashkeel unless a lesson is explicitly about harakat; `لا` is a ligature key (`KeyB`) and is forbidden in text until it is taught (the validator enforces this).
- **UI strings live in `app/src/i18n/messages.en.ts` and `messages.ar.ts`**, never inline in components. Every new string goes into both; `messages.test.ts` enforces key and placeholder parity. Arabic UI strings need a native-speaker review before release.
- Validation is the gate: if `npm run content` fails, the content is wrong. Fix the content, not the validator, unless the rule itself is wrong.

## Layout and key identifiers

- Physical keys use `KeyboardEvent.code` names (`KeyF`, `Semicolon`, `Digit1`, …). The same code means the same finger in every layout.
- `Shift+KeyH` denotes the Shift-layer output of a key. Use the **opposite hand's** Shift.

## Git

- Develop on the assigned feature branch; open PRs as drafts.
- Conventional, descriptive commit messages (`feat(content): …`, `fix(engine): …`, `docs: …`).
