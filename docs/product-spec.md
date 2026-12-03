# Product specification

A desktop-first PWA to learn and practise touch typing in **Arabic first, then English**: TypingClub's guided course with MonkeyType's minimal, fast interface. No videos, only hands-on practice.

## Principles

1. **Always one clear next action.** After any lesson, `Enter` goes to the next one and `Tab`/`R` retries it.
2. **Fast.** Lessons are 30–90 seconds; no loading, no modals before typing starts.
3. **Accurate first.** Stars are capped by accuracy.
4. **Beautiful and calm.** MonkeyType-style minimal dark UI; the chrome fades away while typing (focus mode).
5. **Works offline** and keeps progress locally (accounts come later).

## Information architecture

```
/                Home: continue button, today's goal + streak, course progress
/learn/:course   Course map: sections -> lesson tiles (stars, locked/unlocked)
/learn/:course/:lessonId    Lesson player
/practice        MonkeyType-style free practice (time / words / quote / zen / adaptive)
/stats           Speed + accuracy over time, weakest keys, calendar heatmap
/settings        Theme, sound, keyboard layout mode, hand guide, font size, goals
```

## Course model

Defined in `content/courses/<id>.json` (generated; see [architecture](architecture.md#content-pipeline)).

```
Course -> Section[] -> Lesson[]
Lesson {
  id, n, type, title{en,ar}, newKeys[], allowedKeys[], allowedShift[],
  text | null (dynamic), scored, targets{minAcc,minWpm,goalWpm} | null,
  hold? (anchor lessons), shift? (which Shift hand), meta?
}
```

### Lesson types

| Type | Scored | Purpose |
|---|---|---|
| `intro` | no | Introduce one key (or Shift+key) with finger guidance; completing it earns a check mark |
| `practice` | yes | New keys alone, then mixed with earlier keys |
| `words` | yes | Real words that use the new keys |
| `review` | yes | Words + drills; closes each key group |
| `anchor` | yes | One hand types while the other holds `F` or `J` (hand isolation) |
| `travel` | yes | Each finger moves along its column across rows |
| `sentences` | yes | Sentences with punctuation and capitals / hamza |
| `patterns` | yes | High-frequency letter combinations |
| `tricky` | yes | Look-alike / sound-alike words and spellings |
| `passage` | yes | Original reading passages for endurance |
| `dynamic` | yes | Generated at runtime from the learner's weakest keys |

### Course structure (generated: Arabic 231 lessons, English 249)

**Arabic:** Home Row → Top Row → Bottom Row → Everyday Words → Hamza forms (Shift) → Punctuation → Basic Sentences → Numbers → Sentences with Numbers → Common Patterns → Sentences with Punctuation → Tricky Words → Reading Passages → Dynamic.

**English:** Home → Top → Bottom → Everyday Words → Basic Sentences (lowercase) → Shift (capitals) → Apostrophe & Hyphen → Punctuation → Sentences with Capitals → Tricky Words → Patterns → Numbers → Symbols → Sentences with Numbers & Symbols → Passages → Dynamic.

Key order per row follows TypingClub (see [research](research.md#key-order--1-year-syllabus)); the Arabic course moves `ل ا` second.

### Unlocking

- Lessons unlock sequentially: the next lesson unlocks when the current one is **passed** (≥ 1 star) or, for intros, completed.
- Optional **placement test** at the start: pass a typing test to skip the home-row section.
- Any unlocked lesson can be replayed to improve its stars. Mastery goal: ⭐⭐⭐⭐⭐.

## Grading

Every scored lesson has `targets = { minAcc, minWpm, goalWpm }` (80 % / 5 / 10 for the row sections; rising to 85 % / 20–28 WPM for passages).

```
wpm      = (correctChars / 5) / minutes          // same for Arabic and English
accuracy = correctKeystrokes / totalKeystrokes
pass     = accuracy >= minAcc && wpm >= minWpm   // otherwise 0 stars: retry
speedStars = 1 + count(t in {25,50,75,100}% such that wpm >= minWpm + t*(goalWpm-minWpm))
accuracyCap = acc>=97 ? 5 : acc>=94 ? 4 : acc>=90 ? 3 : 2
stars    = min(speedStars, accuracyCap)
platinum = stars == 5 && accuracy == 100
```

Reference implementation and tests: `scripts/lib/stars.mjs`. The app re-implements it in TypeScript with the same test cases.

## Typing behaviour

- **Character matching, not key matching.** A keystroke is correct if the produced character equals the expected one. This makes `لا` work either via the `B` key or `ل` then `ا`.
- Settings (all per user): **block on error** (the caret does not advance until the right key), **backspace on/off**, **live WPM/accuracy**, **per-word speed**.
- Space is always allowed. `Enter` is never part of lesson text.
- IME composition and dead keys are ignored; the player listens to `keydown` and uses `event.key` when the OS layout is Arabic, or `event.code` + the layout table when "emulate Arabic layout" is on.
- Modifier rule shown by the guide: the Shift side to use is the **opposite hand's** (`ShiftLeft` for right-hand keys).

### Layout modes

| Mode | When | How |
|---|---|---|
| Native | OS layout matches the course | compare `event.key` |
| **Emulated** | e.g. US keyboard, learning Arabic | map `event.code` -> char via `content/layouts/*.json`; works with Shift |

Auto-detect on first keypress: if the first expected key is Arabic and the user's first `event.key` is Latin, offer the emulated mode. Also compare a few `event.code` -> `event.key` pairs against the layout table; on a mismatch (e.g. macOS "Arabic" instead of "Arabic - PC", unverified) offer emulated mode or ask the user to switch to the PC layout, because the finger guide would otherwise be wrong.

## Lesson player (the heart of the app)

- Text area centred, large (32 px), **RTL for Arabic** with a caret that advances right-to-left and a smooth transition. Typed letters take the text colour; wrong letters turn red and stay visible; the current letter is underlined by the caret.
- **On-screen keyboard** below the text for the active layout: highlights the **next key** with its **finger colour**, and shows the Shift key to use. A **hand guide** (left/right/both) shows the finger. Both can be toggled and fade out as the learner progresses.
- **Intro lessons** show a short instruction card ("Use your left index finger") and the target key, no timer.
- **Focus mode**: while typing, chrome (nav, bars) fades out; moving the mouse brings it back.
- **Live stats** (optional): WPM, accuracy, progress.
- **Results screen** (instant, no navigation): stars animate in; actual vs required for accuracy and WPM; mistyped keys; a per-key accuracy heatmap on the keyboard; **attempt playback** (we store keystroke timestamps); buttons *Next (Enter)*, *Retry (Tab)*, *Course map (Esc)*.

## Gamification and consistency

- **Stars** (5 per lesson) and a check mark for intros; section completion.
- **XP and levels**: XP per accepted keystroke × accuracy multiplier.
- **Daily goal** (default 10 minutes) and **streaks**.
- **Badges** (templated on TypingClub): WPM milestones, N five-star lessons in a day, day streaks (5/14/30/60/90/120), attempts per day, session minutes, finishing a section.
- **Calendar heatmap** of practice days.
- Reminders are opt-in (PWA notifications), later.

## Sound and motion

All sounds are **generated with the Web Audio API** (no licensed assets) and can be turned off or set to a volume.

| Event | Sound |
|---|---|
| Correct key | soft mechanical click (3 variants, tiny pitch jitter) |
| Wrong key | low, short "thock", plus a brief red shake of the letter |
| Lesson complete | rising chime; each star adds a note |
| 5 stars | chime + **confetti** |
| New badge | sparkle |
| Streak extended | short fanfare |

Motion rules: ≤ 150 ms for feedback, nothing blocks typing, and respect `prefers-reduced-motion`.

## Practice mode (MonkeyType-style)

Config bar: `[punctuation][numbers] | [time][words][quote][zen][adaptive] | [15 30 60 120]` and language. Word sources: `content/words/*`, `content/texts/*`. **Adaptive** picks words rich in the learner's weak keys. Results include a WPM-over-time chart and a consistency number.

## Themes

Default **"serika dark"**-style tokens (measured from MonkeyType):

```
--bg #323437   --main #e2b714   --sub #646669   --sub-alt #2c2e31
--text #d1d0c5   --error #ca4754   --error-extra #7e2a33
```

Light theme and a few extra palettes later. Fonts: **Vazirmatn** (Arabic), **Roboto Mono** (Latin). Layout is desktop-first (≥ 1024 px), usable down to tablet.

## Accessibility

Keyboard-only navigation, visible focus rings, `aria-live` announcements for results, font-size options (5 sizes), high-contrast theme, reduced-motion support, optional voice-over later.

## Out of scope for v1

Games (TypingClub has five), videos, multiplayer / leaderboards, harakat lessons, mobile layouts, accounts and sync (planned: M6).
