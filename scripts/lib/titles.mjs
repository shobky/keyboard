// Bilingual lesson titles. `labels` is a display string such as "ب & ت".

const TEMPLATES = {
  intro: { en: (l) => `Meet ${l}`, ar: (l) => `تعرّف على ${l}` },
  shiftIntro: { en: (l) => `Meet Shift + ${l}`, ar: (l) => `تعرّف على Shift + ${l}` },
  practice: { en: (l) => `Practice ${l}`, ar: (l) => `تدريب ${l}` },
  mix: { en: (l) => `Mixed practice: ${l}`, ar: (l) => `تدريب مختلط: ${l}` },
  words: { en: (l) => `Words with ${l}`, ar: (l) => `كلمات فيها ${l}` },
  review: { en: (l) => `Review ${l}`, ar: (l) => `مراجعة ${l}` },
  anchorLeft: { en: () => 'Left hand only (hold J)', ar: () => 'اليد اليسرى فقط (اضغط J)' },
  anchorRight: { en: () => 'Right hand only (hold F)', ar: () => 'اليد اليمنى فقط (اضغط F)' },
  travelLeft: { en: () => 'Travel: left hand', ar: () => 'التنقل: اليد اليسرى' },
  travelRight: { en: () => 'Travel: right hand', ar: () => 'التنقل: اليد اليمنى' },
  wordsSet: { en: (n) => `Word practice ${n}`, ar: (n) => `تدريب الكلمات ${n}` },
  sentences: { en: (n) => `Sentences ${n}`, ar: (n) => `جمل ${n}` },
  patterns: { en: (l) => `Patterns: ${l}`, ar: (l) => `أنماط: ${l}` },
  patternWords: { en: (l) => `Words with ${l}`, ar: (l) => `كلمات فيها ${l}` },
  tricky: { en: (l) => `Tricky words: ${l}`, ar: (l) => `كلمات مربكة: ${l}` },
  passage: { en: (l) => `Read & type: ${l}`, ar: (l) => `اقرأ واكتب: ${l}` },
  dynamic: { en: () => 'Dynamic practice (your weak keys)', ar: () => 'تدريب ذكي (حروفك الضعيفة)' },
};

export const makeTitle = (kind, label = '') => {
  const t = TEMPLATES[kind];
  if (!t) throw new Error(`Unknown title kind "${kind}"`);
  return { en: t.en(label), ar: t.ar(label) };
};
