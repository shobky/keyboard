# Research

What we studied, what we verified, and what we decided because of it.

**Verification legend:** ✅ read/measured directly · ⚠️ partly verified · ❌ not accessible (see TODO)

---

## 1. TypingClub (the course model)

### How it was researched

- The live lesson app (`typingclub.com/sportal/*`) sits behind a Cloudflare "verify you are not a bot" check. A headless browser cannot get past it, and we did not try to bypass it. ❌
- TypingClub (EdClub) publishes official handbooks. They describe the whole curriculum, grading and settings, and I extracted them with `pdftotext`. ✅
  - Typing Jungle Teacher Handbook (lesson types, section breakdown, 1- and 2-year syllabi, settings, badges)
  - Teacher Handbook 2011–2017
  - Grade 6 / Grade 11 Typing Handbooks (section tables with min/goal per section)
- **TODO (live walkthrough):** play lessons in the user's own browser to capture the screen layout, animations, sounds and the hand-guide visuals. See [§5](#5-todo-live-typingclub-walkthrough).

### Structure ✅

The default course ("Typing Jungle") has **684 lessons** in sections. Each lesson page shows its number, an icon for its type, 0–5 stars, and a title like "Keys r & u".

| Lessons | Section | Min WPM | Goal WPM |
|---|---|---|---|
| 1–23 | Home Row | 3 | 10 |
| 24–51 | Top Row | 3 | 10 |
| 52–88 | Bottom Row | 3 | 10 |
| 89–126 | Basic Level 1 (lowercase sentences, `,` `.`) | 3–13 | 10–20 |
| 127–137 | Tricky Words 1 | 13 | 20 |
| 138–191 | Shift Key | 3–10 | 10–20 |
| 192–202 | Common Patterns 1 | 10 | 20 |
| 203–233 | Basic Level 2 (capitals + punctuation) | 11–20 | 21–30 |
| 234–244 | Tricky Words 2 | 15 | 25 |
| 245–274 | Numbers | 3–15 | 10–25 |
| 275–285 | Common Patterns 2 | 19 | 29 |
| 286–316 | Basic Level 3 | 21–30 | 31–40 |
| 317–346 | Symbols | 3–10 | 10–25 |
| 347–357 | Common Patterns 3 | 20 | 30 |
| 358–388 | Advanced Level 1 (content passages) | 25–30 | 41–45 |
| 389–418 | More Symbols | 3–10 | 10–20 |
| 419–429 | Tricky Words 3 | 20 | 30 |
| 430–684 | Advanced Levels 2–9 | 31–50 | 46–75 |

Dynamic lessons (generated from the learner's weak keys) appear at the end of the advanced section.

### Key order ✅ (1-year syllabus)

| Section (lessons) | Keys |
|---|---|
| Home row (1–11) | `f j k d s l` |
| Home row (12–23) | `a ; g h` |
| Top row (24–38) | `r u e i w o` |
| Top row (39–51) | `q y p t` |
| Bottom row (52–68) | `v m c ,` |
| Bottom row (69–88) | `z / b n` |
| Shift (use the *opposite* hand's Shift) | `FJDK` → `SLA:GHTY` → `RUEIWOQP` → `VMC?ZNXB` |
| Numbers | `4 7` → `3 8 2 9 1 0 5 6` |
| Symbols | `$ & # * @ ( ! ) % ^` |
| More symbols | `~ ` ' " - = _ + [ ] { } \ \| < >` |

### Lesson types ✅

Character introduction (score-free, with finger instructions) · Character review · Practice · **Anchoring** (hold F or J with one hand so the other hand must type alone) · **Travel** (type along the diagonals, so each finger covers its column) · Common patterns · Tricky words · Dynamic · Games (Apple Thieves, Balloon Valley, Monster Attack, Whack a Monster, Bubble Burster) · Speed lessons (10–75 WPM) · Videos · Advanced content passages.

We copy the pedagogical ideas (all but games and videos in v1).

### Grading ✅

- Each lesson has a **minimum accuracy, minimum WPM, and a goal WPM**. Defaults for the row sections are **80 % accuracy, 5 WPM minimum, 10 WPM goal** (Lesson 1: min 3, goal 8).
- Goals climb section by section (≈10 → 30 WPM in basics, 46–75 in advanced).
- Stars come from "a combination of speed and accuracy". ≥ 1 star passes; **5 stars = mastery**, and the handbook tells learners "just passing the lesson isn't the real goal". A "platinum" star marks the maximum score. Introductory lessons earn a check mark instead.
- The exact star thresholds are not published, so we define our own ([product-spec §Grading](product-spec.md#grading)).

### Settings and feedback ✅

Virtual keyboard guide · hand guides (both / left / right; recommended off in advanced lessons) · keyboard sound (typewriter clicks, error alert) · live WPM + accuracy · per-word speed · **block on error(s)** (1st/2nd/3rd) · **backspace on/off** (on for beginners) · five font sizes · themes · voice-over.
Results screen: performance vs requirements, **attempt playback**, mistyped characters. Stats: weakest keys and fingers, keyboard coverage, practice calendar, punch card. Badges: WPM milestones (10…150), N five-star lessons in a day, 5/14/30/60/90/120-day streaks, attempts per day, session minutes (15/30/60/120).

### Pacing guidance ✅

45–60 min/week in 2–3 short sessions · accuracy before speed · do the first sections in order · never look at the keyboard (feel the F/J bumps) · optional placement test to skip the intro.

### Arabic ✅

TypingClub has **no Arabic course** (`/arabic` → 404; the language series are Spanish, French, German). Arabic learners have no guided option, which is the gap this project fills.

---

## 2. MonkeyType (the look and feel)

Measured by rendering `monkeytype.com` in headless Chromium. ✅

- **Layout:** logo + icon nav at top; below it a centred pill-shaped config bar `[@ punctuation  # numbers] [time words quote zen custom] [15 30 60 120]`; language label; a large centred word area (3 lines visible, 32 px); `tab` + `enter` restarts; `esc` or `ctrl+shift+p` opens the command line. "Click here or press any key to focus", and the whole UI fades away while you type (focus mode).
- **Default theme `serika dark`:**

  | Token | Value |
  |---|---|
  | `--bg-color` | `#323437` |
  | `--main-color` / caret | `#e2b714` |
  | `--sub-color` | `#646669` |
  | `--sub-alt-color` | `#2c2e31` |
  | `--text-color` | `#d1d0c5` |
  | `--error-color` | `#ca4754` |
  | `--error-extra-color` | `#7e2a33` |

- **Fonts:** `"Roboto Mono"` with **Vazirharf** as the Arabic fallback.
- **Typing feedback:** untyped letters in sub colour, correct in text colour, wrong in error colour; smooth caret; live WPM / accuracy.
- **Stack** (README badges ✅): TypeScript, Solid, Vite, Tailwind, SASS, Chart.js, Anime.js; Express, MongoDB, Redis, Firebase. **GPL-3.0**: we reuse *ideas and measured colour tokens only*, never code or word lists.
- **Arabic / RTL** ✅: `arabic.json` declares `rightToLeft: true` and `joiningScript: true`, i.e. languages carry RTL and joining flags. Other lists: `arabic_10k`, `arabic_egypt`, `arabic_egypt_1k`, `arabic_morocco`. ⚠️ We did not read the rendering code.

---

## 3. Arabic keyboard and teaching specifics

Layout source: X11 `xkb/symbols/ara` (basic variant) from this machine, cross-checked with the Wikimedia diagram's revision notes. ✅ Stored in `content/layouts/ar-101.json`.

```
Row    Keys (QWERTY position -> Arabic)
top    q ض  w ص  e ث  r ق  t ف  y غ  u ع  i ه  o خ  p ح  [ ج  ] د
home   a ش  s س  d ي  f ب  g ل  h ا  j ت  k ن  l م  ; ك  ' ط
bottom z ئ  x ء  c ؤ  v ر  b لا n ى  m ة  , و  . ز  / ظ
other  ` ذ
```

Shift layer: `h→أ  y→إ  n→آ  k→،  p→؛  /→؟  ;→:  '→"` and the harakat on `q w e r a s x` and `` ` `` (ّ). Digits `1–0` produce Western digits; `1 !`, `9 )`, `0 (`.

### Decisions driven by Arabic

1. **Key order = TypingClub's physical order, with one change.** ل and ا are the most frequent Arabic letters, so pair `g h` is introduced second (after `f j`) rather than last. This unlocks the "ال" prefix and real words early.
2. **`لا` is a ligature key** (`b`, left index). Typing ل then ا is also correct, so the engine compares *characters*, not key codes. In the course, the sequence `لا` is **forbidden in text until the `b` key is taught**, and the validator enforces this.
3. **Hamza forms (أ إ آ) and punctuation (، ؟ ؛ .) live on the Shift layer**, so "Shift" is taught right after the first words, before sentences. TypingClub teaches capitals much later because English sentences work without them; Arabic sentences don't.
4. **Shift hand rule:** opposite-hand Shift for every Shift-layer key.
5. **Many users type Arabic on a US keyboard with no Arabic OS layout.** The app must offer an *emulated* layout: map `KeyboardEvent.code` → Arabic character itself. This is the main reason the layout files list physical `code`s.
6. **RTL rendering:** caret and progress move right-to-left. Coloured per-letter spans must not break letter joining (shaping). Spike in M1 (see roadmap).
7. **Harakat** are optional and advanced; they are not in the v1 course.
8. **WPM** uses the same 5-characters-per-word rule in both languages.

---

## 4. Pedagogy: how people learn this best

Synthesised from TypingClub's handbooks, keybr's adaptive approach, and general skill-acquisition practice. These are the principles the course design follows.

1. **Accuracy first, speed follows.** Stars cap on accuracy; early lessons can block on error.
2. **Two keys at a time**, each with a score-free introduction that states the finger.
3. **Spaced mixing:** every new pair is practised alone, then mixed with everything learned.
4. **Real words as early as possible** (Arabic: from the third key pair).
5. **Short lessons (30–90 s)** with one-key advance (Enter) to keep pace; retry is one key (Tab/R).
6. **One-handed anchoring and diagonal travel** drills break hunt-and-peck habits.
7. **Visual guidance is faded out** (hand guide, then the keyboard) as the learner progresses.
8. **Adaptive weak-key practice** (dynamic lessons) after the structured course.
9. **Consistency over intensity:** daily goal, streaks, badges, a practice calendar. Aim for 10–15 minutes a day.
10. **Fun that doesn't distract:** subtle sounds, star pops and confetti on mastery, no blocking animations.

---

## 5. TODO: live TypingClub walkthrough

Requires the user's own computer (Cloudflare blocks the cloud browser). Plan once a computer is connected:

1. Play Lessons 1, 2, 12 and 24, and the first Basic lesson.
2. Capture: lesson screen layout, on-screen keyboard and hand guide visuals, caret/error behaviour, sound design, the results screen with stars and requirements, and the lesson map.
3. Add findings here and adjust `docs/product-spec.md` if anything differs.

---

## Sources

- TypingClub handbooks: `static.typingclub.com/m/edclubdocs/media/pdf/typing-jungle-handbook.pdf`, `…/typing_jungle_syllabus_oneyearplan.pdf`, `…/Grade6_Typing_Handbook.pdf`, `…/Grade11_Typing_Handbook.pdf`; `static.typingclub.com/m/corp2/other/typingclub-teacher-handbook.pdf`
- `typingclub.com` homepage (feature list)
- `monkeytype.com` (rendered) and `github.com/monkeytypegame/monkeytype` (README, language files)
- X11 `xkb/symbols/ara`
