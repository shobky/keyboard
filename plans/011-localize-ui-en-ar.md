# Plan 011: The interface speaks Arabic or English, with a right-to-left layout for Arabic

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: `git diff --stat bc34857..HEAD -- app/src`
> Earlier plans (003–010) will have changed many files and added UI strings. That is expected. **Run this plan last**, and before Step 5 list every user-visible string in `app/src/**/*.tsx` again (see Step 5's command); the inventory below covers only the strings that existed at `bc34857`.

## Status

- **Priority**: P2 (high value: Arabic is the primary course)
- **Effort**: L
- **Risk**: MED (touches every component; RTL layout regressions)
- **Depends on**: plans/005-settings-page-and-model.md (settings schema). Run after 003, 006, 007, 008, 009 and 010 so their strings get translated too.
- **Category**: direction (localization)
- **Planned at**: commit `bc34857`, 2026-12-03

## Why this matters

The app teaches **Arabic first**, yet every word of the interface is English: headings, instructions ("Use your left index finger for…"), results, settings and the wrong-layout banner. The spec's M5 lists "localisation of UI strings (EN/AR)". Lesson and section titles are already stored in both languages (`title: { en, ar }`), but the UI always shows `.en` first. After this plan, a learner can switch the interface language. Arabic flips the page chrome to right-to-left. The physical on-screen keyboard stays left-to-right, as real keyboards are.

## Current state

- No i18n code exists. Strings are inline in components:
  - `app/src/features/home/Home.tsx` — headline, intro sentence, course subtitles (`'Arabic touch typing · 231 lessons'`).
  - `app/src/features/course/CourseMap.tsx` — `Loading…`, `Unknown course.`, shows `lesson.title.en` and `section.title.en` + `.ar`.
  - `app/src/features/player/LessonPage.tsx` — `← {section.title.en}`, `lesson {n} · {type}`, title h1, `Dynamic practice is generated … M4.`, `Loading…`, `Lesson not found.`
  - `app/src/features/player/LessonIntro.tsx` — "Use your {finger} for {key} and the left/right Shift." / "Keep your {finger} resting on {key} ({code}) the whole lesson." (the key char and finger name are styled spans).
  - `app/src/features/player/keyGuide.ts:26-32` — `FINGER_NAMES` (English) and `fingerName()`; tested in `keyGuide.test.ts:35-37`.
  - `app/src/features/player/Player.tsx` — `wpm`, `Start typing to begin.`
  - `app/src/features/player/Results.tsx` — `{n} of 5 stars`, `✓ done`, `Not passed yet. Try again (Tab).`, `Platinum: perfect accuracy!`, metric labels `wpm`/`accuracy`/`time`, `need …, goal …`, `missed:`, buttons `next ⏎`, `retry ⇥`, `course map esc`.
  - `app/src/features/player/WrongLayoutBanner.tsx` — banner sentence + `emulate Arabic`.
  - `app/src/ui/SettingsBar.tsx` / `Shell.tsx` — `emulate layout`, `keyboard`, the title tooltip, and (after plan 005) `settings`; the brand `keyboard` stays untranslated.
  - `app/src/App.tsx:14` — `Page not found.`
  - Added by earlier plans (if executed): `app/src/features/player/announce.ts` (plan 003), `app/src/features/settings/fields.ts` labels/hints (plans 005–008), the Shift hint (006), the text-size and theme labels (007).
- `app/index.html:2` `<html lang="en">`; there is no `dir`. `app/src/index.css` sets `[lang='ar'] { font-family: var(--font-arabic); }`, so `lang="ar"` on `<html>` switches the whole UI to Vazirmatn.
- The on-screen keyboard forces `dir="ltr"` (`OnScreenKeyboard.tsx:39`). Keep that.
- Settings (plan 005): `app/src/settings/schema.ts` (`Settings`, `DEFAULTS`, `CHOICES`, `sanitizeSettings`), `app/src/features/settings/fields.ts`. Follow plan 005's recipe for adding a setting.
- If plan 007 landed, `app/src/theme/applyTheme.ts` + `main.tsx` show the pattern for applying a setting to `<html>` before first render and on change. Mirror it.
- Conventions: pure functions + tests; strict TS; < 150 lines per file (split the message files by area if needed); no `any`.

## Commands you will need

| Purpose | Command (repo root) | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Tests | `npm --prefix app test` | all pass |
| Build | `npm run build` | exit 0 |
| Find strings | `grep -rnE ">[^<{}]*[A-Za-z]{3,}[^<{}]*<|'[A-Z][a-z]+ [a-z]+" app/src --include=*.tsx` | review list |

## Scope

**In scope**: `app/src/i18n/**` (create), `app/src/settings/schema.ts`, `schema.test.ts`, `app/src/features/settings/fields.ts`, `app/src/main.tsx`, every component under `app/src/features/**` and `app/src/ui/**`, `app/src/App.tsx`, `app/src/features/player/keyGuide.ts` and its test (move finger names out), `app/src/features/player/announce.ts` (+ test) if it exists.

**Out of scope**:
- Lesson text and content files (`content/**`, `scripts/**`).
- Number formatting: keep Western digits (0–9) in both languages. The lessons teach those digits.
- An i18n library (i18next, FormatJS). A ~40-line typed dictionary is enough at this size.

## Git workflow

Branch `advisor/011-i18n`; commits per area: `feat(i18n): typed message catalogue`, `feat(i18n): localize player`, `feat(i18n): rtl chrome`.

## Steps

### Step 1: Core (pure)

Create `app/src/i18n/`:
- `messages.en.ts`: `export const en = { 'home.title': 'Learn to type without looking.', … } as const;`. Keys are dotted by area. Placeholders use `{name}`.
- `messages.ar.ts`: `export const ar: Messages = { … }`, where `Messages = { readonly [K in keyof typeof en]: string }` is exported from `messages.en.ts`. A missing key is then a type error.
- `format.ts`:
  ```ts
  export type Locale = 'en' | 'ar';
  export type Part = { readonly text: string } | { readonly param: string };
  /** Split "Use {finger} for {key}" into text and param parts so components can style params. */
  export const formatParts = (template: string, params: Readonly<Record<string, string>>): readonly Part[]
  export const format = (template: string, params?: Readonly<Record<string, string | number>>): string
  export const detectLocale = (languages: readonly string[]): Locale  // first tag starting with 'ar' → 'ar', else 'en'
  export const dirOf = (locale: Locale): 'rtl' | 'ltr'
  ```
  For `formatParts`, a `{param}` part carries the param name. The component looks up the value and styles it. An unknown placeholder is left as literal text.
- `format.test.ts`: `format` replaces params and leaves unknown ones; `formatParts` order and types; `detectLocale(['ar-EG','en'])` → `ar`, `['en-US']` → `en`, `[]` → `en`; `dirOf`.
- `messages.test.ts`: for every key, the set of `{placeholders}` in `ar[key]` equals the set in `en[key]`; no `ar` value is empty; no `ar` value equals its `en` value unless it is listed in an explicit allowlist (e.g. `'brand'`).

**Verify**: `npm --prefix app test -- i18n` (or `-- format messages`) → pass.

### Step 2: Setting + `<html lang dir>`

- `schema.ts`: `uiLanguage: Locale`, default `'en'`, `CHOICES.uiLanguage = ['en', 'ar']`, plus a schema test case. In `store.ts`, initialise a **fresh** user (nothing persisted) with `detectLocale(navigator.languages)`. Do this in the store's initial state, not in `DEFAULTS`, so `DEFAULTS` stays pure. This relies on plan 005's `merge` calling `sanitizeSettings(persisted, current)`: with nothing stored, `current` (holding the detected locale) is the fallback. If `store.ts` instead calls `sanitizeSettings(persisted)` with one argument, STOP; detection would always be reset to `'en'`.
- `fields.ts`: a new group `{ id: 'language', title: … }` with a choice `uiLanguage` and options `English` / `العربية`. Option labels are always shown in their own language.
- `app/src/i18n/applyLocale.ts` (edge): sets `document.documentElement.lang` and `.dir`. Call it in `main.tsx` before render and on change, the same way as the theme (plan 007).

### Step 3: `useT`

`app/src/i18n/useT.ts`:
```ts
export const useT = () => { const locale = useSettings((s) => s.uiLanguage); … return { t, locale }; };
// t(key, params?) => string  (format(messages[locale][key], params))
```
Add a `<T k="intro.use" params={{ finger: <b>…</b>, key: <span>…</span> }} />` helper component **only if** you need styled params (LessonIntro does). It maps `formatParts` output to React nodes.

### Step 4: Messages — use these translations

Translate exactly as below (a native-speaker review is tracked separately). Glossary for any string not listed: settings → الإعدادات, typing → الكتابة, display → العرض, sound → الصوت, theme → السمة, language → اللغة, lesson → درس, course → دورة, key → مفتاح, Shift → Shift (keep Latin), accuracy → الدقة, speed → السرعة, on/off → تشغيل/إيقاف.

| key | en | ar |
|---|---|---|
| home.title | Learn to type without looking. | تعلّم الكتابة دون النظر إلى لوحة المفاتيح. |
| home.intro | Pick a course. Lessons are short, and Enter always takes you to the next one. | اختر دورة. الدروس قصيرة، ومفتاح Enter ينقلك دائمًا إلى الدرس التالي. |
| home.ar.subtitle | Arabic touch typing · {n} lessons | الكتابة باللمس بالعربية · {n} درسًا |
| home.en.subtitle | English touch typing · {n} lessons | الكتابة باللمس بالإنجليزية · {n} درسًا |
| common.loading | Loading… | جارٍ التحميل… |
| common.unknownCourse | Unknown course. | دورة غير معروفة. |
| common.lessonNotFound | Lesson not found. | الدرس غير موجود. |
| common.pageNotFound | Page not found. | الصفحة غير موجودة. |
| lesson.meta | lesson {n} · {type} | الدرس {n} · {type} |
| lesson.dynamicSoon | Dynamic practice is generated from your weakest keys. It is coming soon. | يُنشأ التدريب التكيّفي من أضعف مفاتيحك، وسيتوفر قريبًا. |
| lesson.start | Start typing to begin. | ابدأ الكتابة للبدء. |
| type.intro / practice / words / review / anchor / travel / sentences / patterns / tricky / passage / dynamic | intro … dynamic | مقدمة / تدريب / كلمات / مراجعة / تثبيت / تنقّل / جمل / أنماط / كلمات صعبة / نص / تدريب تكيّفي |
| intro.use | Use your {finger} for {key}. | استخدم {finger} لكتابة {key}. |
| intro.useShift | Use your {finger} for {key} and the {side} Shift. | استخدم {finger} لكتابة {key} مع مفتاح Shift {side}. |
| side.left / side.right | left / right | الأيسر / الأيمن |
| intro.hold | Keep your {finger} resting on {key} ({code}) the whole lesson. | أبقِ {finger} على {key} ({code}) طوال الدرس. |
| finger.L-pinky … R-pinky, thumb | left pinky, left ring finger, left middle finger, left index finger, right index finger, right middle finger, right ring finger, right pinky, thumb | خنصر اليد اليسرى، بنصر اليد اليسرى، وسطى اليد اليسرى، سبابة اليد اليسرى، سبابة اليد اليمنى، وسطى اليد اليمنى، بنصر اليد اليمنى، خنصر اليد اليمنى، الإبهام |
| stats.wpm | wpm | كلمة/دقيقة |
| results.stars | {n} of 5 stars | {n} من 5 نجوم |
| results.done | ✓ done | ✓ تم |
| results.notPassed | Not passed yet. Try again (Tab). | لم تنجح بعد. حاول مجددًا (Tab). |
| results.platinum | Platinum: perfect accuracy! | بلاتيني: دقة كاملة! |
| results.accuracy / results.time | accuracy / time | الدقة / الوقت |
| results.needWpm | need {min}, goal {goal} | المطلوب {min}، والهدف {goal} |
| results.needAcc | need {min}% | المطلوب {min}% |
| results.missed | missed: | الأخطاء: |
| results.next / retry / map | next ⏎ / retry ⇥ / course map esc | التالي ⏎ / إعادة ⇥ / خريطة الدورة esc |
| banner.wrongLayout | Your keyboard is typing Latin letters. Switch your OS keyboard to Arabic (101), or emulate the Arabic layout on this keyboard. | لوحة مفاتيحك تكتب حروفًا لاتينية. غيّر لغة لوحة المفاتيح في نظامك إلى العربية (101)، أو حاكِ التخطيط العربي على هذه اللوحة. |
| banner.emulate | emulate Arabic | محاكاة العربية |
| nav.emulate / nav.keyboard / nav.settings | emulate layout / keyboard / settings | محاكاة التخطيط / لوحة المفاتيح / الإعدادات |
| nav.emulateHint | Map physical keys through the course layout, e.g. learn Arabic on a US keyboard | طابِق المفاتيح الفعلية مع تخطيط الدورة، مثلًا لتعلّم العربية على لوحة مفاتيح إنجليزية |
| settings.language | Interface language | لغة الواجهة |

Move `FINGER_NAMES` out of `keyGuide.ts` into the messages (`finger.<Finger>`). Delete `fingerName` and its test case. Callers use `t(\`finger.${finger}\`)`. Keep a typed key: define `type FingerKey = \`finger.${Finger}\`` and make sure those keys exist in `en`.

### Step 5: Migrate components

Re-run the "Find strings" grep. Replace every user-visible string in `app/src/**/*.tsx` (and `announce.ts`, `fields.ts`) with `t(...)`. Specifics:
- Lesson, section and course titles: show `title[locale]` as the main text and the other language after the `·` in `text-sub`, each in its own `<bdi lang=…>`.
- `Home.tsx`: the course card titles (`العربية`, `English`) stay as they are in both locales.
- Content strings (letters, key labels) keep `lang={course.language}`. UI strings take the page's `lang`; don't put `lang` on them.

**Verify** after each file: `npm run typecheck` → exit 0.

### Step 6: RTL chrome

With `<html dir="rtl">`, flex rows and `justify-between` mirror automatically. Fix the rest:
- `LessonPage.tsx` back link arrow: `{dirOf(locale) === 'rtl' ? '→' : '←'}`.
- Search `grep -rnE "\b(ml|mr|pl|pr|left|right|text-left|text-right)-" app/src --include=*.tsx` and replace each hit with the logical utility (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`). **Except** inside `OnScreenKeyboard.tsx`, which keeps `dir="ltr"` and its physical layout.
- `TypingText` keeps its own `dir` from the course (`rtl` for the Arabic course) regardless of UI language. An English course in an Arabic UI must still type left-to-right.

### Step 7: Manual check (browser required)

`npm run dev`, set the interface language to العربية in `/settings`:
- The whole UI is Arabic, right-aligned, in Vazirmatn; the header logo sits on the right.
- The on-screen keyboard is still drawn in physical order (Q/ض at the left).
- An English lesson in the Arabic UI: the lesson text is LTR, and its instructions are Arabic.
- Switch back to English: everything returns, and the choice persists across reloads.
- First visit with the browser language set to Arabic (clear localStorage) → the UI starts in Arabic.

## Test plan

`format.test.ts`, `messages.test.ts` (key/placeholder parity is the main regression guard), a `schema.test.ts` case, and the updated `keyGuide.test.ts`.

## Done criteria

- [ ] `npm run typecheck`, `npm --prefix app test`, `npm run build` exit 0
- [ ] `grep -rn "Learn to type without looking\|Start typing to begin\|course map esc" app/src --include=*.tsx` → no matches (they live only in `messages.en.ts`)
- [ ] `grep -n "FINGER_NAMES" app/src/features/player/keyGuide.ts` → no matches
- [ ] `messages.test.ts` passes (placeholder parity)
- [ ] `plans/README.md` updated

## STOP conditions

- A message file would exceed ~150 lines. Split it by area (`messages.en/player.ts` etc.) and keep one aggregate type, but stop if the typing can't stay `any`-free.
- RTL breaks the lesson text direction for the English course, and the fix would need changing `TypingText`'s `dir` logic beyond "use the course's direction".
- You're unsure of an Arabic translation not covered by the table and glossary. Use your best translation, list it under "needs review" in your report, and continue (this is not a hard stop).

## Maintenance notes

- **Every new UI string goes into both message files.** The parity test enforces it. Mention this in `CLAUDE.md` (one bullet under "Content rules"), in this plan's final commit.
- The Arabic strings need a native-speaker review before launch (roadmap question 6 covers content; add the UI strings to that review).
- If more locales are added, `Locale`, `CHOICES.uiLanguage` and `detectLocale` grow together; `dirOf` must learn each new RTL locale.
