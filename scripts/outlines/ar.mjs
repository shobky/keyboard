// Arabic course outline. Key order mirrors TypingClub's finger progression, with one deliberate change:
// ل and ا (the most frequent Arabic letters) come second so "ال" words unlock early.
const ROW = { minAcc: 80, minWpm: 5, goalWpm: 10 };

export default {
  id: 'ar',
  language: 'ar',
  layout: 'ar-101',
  title: { en: 'Arabic Touch Typing', ar: 'الطباعة باللمس بالعربية' },
  capitalizedWords: false,
  sections: [
    {
      id: 'home', kind: 'keys', anchor: true, targets: ROW,
      title: { en: 'Home Row', ar: 'الصف الأوسط' },
      groups: [['KeyF', 'KeyJ'], ['KeyG', 'KeyH'], ['KeyD', 'KeyK'], ['KeyS', 'KeyL'], ['KeyA', 'Semicolon'], ['Quote']],
    },
    {
      id: 'top', kind: 'keys', anchor: true, targets: ROW,
      title: { en: 'Top Row', ar: 'الصف العلوي' },
      groups: [['KeyR', 'KeyU'], ['KeyE', 'KeyI'], ['KeyW', 'KeyO'], ['KeyQ', 'KeyP'], ['KeyT', 'KeyY'], ['BracketLeft', 'BracketRight']],
    },
    {
      id: 'bottom', kind: 'keys', travel: true, targets: ROW,
      title: { en: 'Bottom Row', ar: 'الصف السفلي' },
      groups: [['KeyV', 'KeyM'], ['KeyC', 'Comma'], ['KeyZ', 'Slash'], ['KeyB', 'KeyN'], ['KeyX', 'Period'], ['Backquote']],
    },
    {
      id: 'words1', kind: 'words', lessons: 6, targets: { minAcc: 80, minWpm: 8, goalWpm: 14 },
      title: { en: 'Everyday Words', ar: 'كلمات يومية' },
    },
    {
      id: 'hamza', kind: 'shift', targets: ROW,
      title: { en: 'Shift: Hamza Forms', ar: 'Shift: صور الهمزة' },
      groups: [['KeyH', 'KeyY'], ['KeyN']],
    },
    {
      id: 'punct', kind: 'shift', targets: ROW,
      title: { en: 'Punctuation', ar: 'علامات الترقيم' },
      groups: [['KeyK', 'Period'], ['Slash', 'KeyP'], ['Semicolon', 'Quote'], ['Digit1'], ['Digit9', 'Digit0']],
    },
    {
      id: 'basic1', kind: 'sentences', lessons: 8, perLesson: 3, mustNotMatch: '[:"!()]|\\d',
      targets: { minAcc: 80, minWpm: 10, goalWpm: 16 },
      title: { en: 'Basic Sentences', ar: 'جمل أساسية' },
    },
    {
      id: 'numbers', kind: 'keys', scope: 'section', targets: ROW,
      title: { en: 'Numbers', ar: 'الأرقام' },
      groups: [['Digit4', 'Digit7'], ['Digit3', 'Digit8'], ['Digit2', 'Digit9'], ['Digit1', 'Digit0'], ['Digit5', 'Digit6']],
    },
    {
      id: 'numsent', kind: 'sentences', lessons: 4, perLesson: 2, mustMatch: '\\d',
      targets: { minAcc: 80, minWpm: 10, goalWpm: 16 },
      title: { en: 'Sentences with Numbers', ar: 'جمل فيها أرقام' },
    },
    {
      id: 'patterns', kind: 'patterns', perLesson: 3,
      targets: { minAcc: 80, minWpm: 12, goalWpm: 18 },
      title: { en: 'Common Patterns', ar: 'أنماط شائعة' },
    },
    {
      id: 'basic2', kind: 'sentences', lessons: 4, perLesson: 3, mustMatch: '[:"!()]',
      targets: { minAcc: 85, minWpm: 14, goalWpm: 20 },
      title: { en: 'Sentences with Punctuation', ar: 'جمل بعلامات الترقيم' },
    },
    {
      id: 'tricky', kind: 'tricky',
      targets: { minAcc: 85, minWpm: 14, goalWpm: 20 },
      title: { en: 'Tricky Words', ar: 'كلمات مربكة' },
    },
    {
      id: 'advanced', kind: 'passages',
      targets: { minAcc: 85, minWpm: 18, goalWpm: 28 },
      title: { en: 'Reading Passages', ar: 'نصوص للقراءة والكتابة' },
    },
    {
      id: 'dynamic', kind: 'dynamic',
      targets: { minAcc: 85, minWpm: 15, goalWpm: 25 },
      title: { en: 'Dynamic Practice', ar: 'تدريب ذكي' },
    },
  ],
};
