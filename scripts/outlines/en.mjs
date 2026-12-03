// English course outline. Key order follows TypingClub's published Typing Jungle syllabus.
const ROW = { minAcc: 80, minWpm: 5, goalWpm: 10 };

export default {
  id: 'en',
  language: 'en',
  layout: 'en-qwerty',
  title: { en: 'English Touch Typing', ar: 'الطباعة باللمس بالإنجليزية' },
  capitalizedWords: true,
  sections: [
    {
      id: 'home', kind: 'keys', anchor: true, targets: ROW,
      title: { en: 'Home Row', ar: 'الصف الأوسط' },
      groups: [['KeyF', 'KeyJ'], ['KeyD', 'KeyK'], ['KeyS', 'KeyL'], ['KeyA', 'Semicolon'], ['KeyG', 'KeyH']],
    },
    {
      id: 'top', kind: 'keys', anchor: true, targets: ROW,
      title: { en: 'Top Row', ar: 'الصف العلوي' },
      groups: [['KeyR', 'KeyU'], ['KeyE', 'KeyI'], ['KeyW', 'KeyO'], ['KeyQ', 'KeyP'], ['KeyT', 'KeyY']],
    },
    {
      id: 'bottom', kind: 'keys', travel: true, targets: ROW,
      title: { en: 'Bottom Row', ar: 'الصف السفلي' },
      groups: [['KeyV', 'KeyM'], ['KeyC', 'Comma'], ['KeyZ', 'Slash'], ['KeyB', 'KeyN'], ['KeyX', 'Period']],
    },
    {
      id: 'words1', kind: 'words', lessons: 6, targets: { minAcc: 80, minWpm: 8, goalWpm: 14 },
      title: { en: 'Everyday Words', ar: 'كلمات يومية' },
    },
    {
      id: 'basic1', kind: 'sentences', lessons: 6, perLesson: 3, lowercase: true,
      targets: { minAcc: 80, minWpm: 10, goalWpm: 16 },
      title: { en: 'Basic Sentences', ar: 'جمل أساسية' },
    },
    {
      id: 'shift', kind: 'shift', targets: ROW,
      title: { en: 'Shift: Capital Letters', ar: 'Shift: الأحرف الكبيرة' },
      groups: [
        ['KeyF', 'KeyJ', 'KeyD', 'KeyK'],
        ['KeyS', 'KeyL', 'KeyA', 'Semicolon', 'KeyG', 'KeyH', 'KeyT', 'KeyY'],
        ['KeyR', 'KeyU', 'KeyE', 'KeyI', 'KeyW', 'KeyO', 'KeyQ', 'KeyP'],
        ['KeyV', 'KeyM', 'KeyC', 'Slash', 'KeyZ', 'KeyN', 'KeyX', 'KeyB'],
      ],
    },
    {
      id: 'punctkeys', kind: 'keys', scope: 'section', targets: ROW,
      title: { en: 'Apostrophe & Hyphen', ar: 'الفاصلة العليا والشرطة' },
      groups: [['Quote'], ['Minus']],
    },
    {
      id: 'punct', kind: 'shift', targets: ROW,
      title: { en: 'Punctuation', ar: 'علامات الترقيم' },
      groups: [['Digit1'], ['Quote'], ['Digit9', 'Digit0']],
    },
    {
      id: 'basic2', kind: 'sentences', lessons: 8, perLesson: 3, mustNotMatch: '\\d|[$%&@#]',
      targets: { minAcc: 85, minWpm: 14, goalWpm: 22 },
      title: { en: 'Sentences with Capitals & Punctuation', ar: 'جمل بأحرف كبيرة وعلامات ترقيم' },
    },
    {
      id: 'tricky', kind: 'tricky',
      targets: { minAcc: 85, minWpm: 14, goalWpm: 22 },
      title: { en: 'Tricky Words', ar: 'كلمات مربكة' },
    },
    {
      id: 'patterns', kind: 'patterns', perLesson: 4,
      targets: { minAcc: 85, minWpm: 15, goalWpm: 25 },
      title: { en: 'Common Patterns', ar: 'أنماط شائعة' },
    },
    {
      id: 'numbers', kind: 'keys', scope: 'section', targets: ROW,
      title: { en: 'Numbers', ar: 'الأرقام' },
      groups: [['Digit4', 'Digit7'], ['Digit3', 'Digit8'], ['Digit2', 'Digit9'], ['Digit1', 'Digit0'], ['Digit5', 'Digit6']],
    },
    {
      id: 'symbols', kind: 'shift', targets: ROW,
      title: { en: 'Symbols', ar: 'الرموز' },
      groups: [['Digit4', 'Digit5'], ['Digit7', 'Digit8'], ['Digit2', 'Digit3']],
    },
    {
      id: 'basic3', kind: 'sentences', lessons: 6, perLesson: 2, mustMatch: '\\d|[$%&@#]',
      targets: { minAcc: 85, minWpm: 15, goalWpm: 25 },
      title: { en: 'Sentences with Numbers & Symbols', ar: 'جمل فيها أرقام ورموز' },
    },
    {
      id: 'advanced', kind: 'passages',
      targets: { minAcc: 85, minWpm: 20, goalWpm: 30 },
      title: { en: 'Reading Passages', ar: 'نصوص للقراءة والكتابة' },
    },
    {
      id: 'dynamic', kind: 'dynamic',
      targets: { minAcc: 85, minWpm: 20, goalWpm: 30 },
      title: { en: 'Dynamic Practice', ar: 'تدريب ذكي' },
    },
  ],
};
