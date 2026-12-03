import type { Targets } from '../engine';

export type Localized = { readonly en: string; readonly ar: string };

export type LessonType =
  | 'intro' | 'practice' | 'words' | 'review' | 'anchor' | 'travel'
  | 'sentences' | 'patterns' | 'tricky' | 'passage' | 'dynamic';

export type Lesson = {
  readonly id: string;
  readonly n: number;
  readonly type: LessonType;
  readonly title: Localized;
  readonly newKeys: readonly string[];
  readonly text: string | null;
  readonly scored: boolean;
  readonly targets: Targets | null;
  readonly allowedKeys: readonly string[];
  readonly allowedShift: readonly string[];
  readonly hold?: string;
  readonly shift?: readonly string[];
};

export type Section = { readonly id: string; readonly title: Localized; readonly lessons: readonly Lesson[] };

export type Course = {
  readonly id: string;
  readonly language: 'ar' | 'en';
  readonly rtl: boolean;
  readonly layout: string;
  readonly title: Localized;
  readonly lessonCount: number;
  readonly sections: readonly Section[];
};

export type Finger =
  | 'L-pinky' | 'L-ring' | 'L-middle' | 'L-index'
  | 'R-index' | 'R-middle' | 'R-ring' | 'R-pinky' | 'thumb';

export type LayoutKey = {
  readonly code: string;
  readonly row: 'number' | 'top' | 'home' | 'bottom' | 'space';
  readonly finger: Finger;
  readonly base: string;
  readonly shift: string;
};

export type Layout = {
  readonly id: string;
  readonly name: string;
  readonly language: 'ar' | 'en';
  readonly rtl: boolean;
  readonly keys: readonly LayoutKey[];
};
