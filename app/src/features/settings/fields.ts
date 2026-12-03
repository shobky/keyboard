import type { CHOICES, ChoiceKey, Settings } from '../../settings/schema';
import { THEMES } from '../../theme/themes';

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

type Option<K extends ChoiceKey> = { readonly value: (typeof CHOICES)[K][number]; readonly label: string };

// Choice fields cover every key in CHOICES, so a new choice setting only needs its CHOICES entry and a field here.
type ChoiceField = {
  [K in ChoiceKey]: {
    readonly kind: 'choice';
    readonly key: K;
    readonly label: string;
    readonly hint?: string;
    readonly options: readonly Option<K>[];
  };
}[ChoiceKey];

export type Field =
  { readonly kind: 'toggle'; readonly key: BoolKey; readonly label: string; readonly hint?: string } | ChoiceField;

export type FieldGroup = { readonly id: string; readonly title: string; readonly fields: readonly Field[] };

export const FIELD_GROUPS: readonly FieldGroup[] = [
  {
    id: 'typing',
    title: 'Typing',
    fields: [
      {
        kind: 'choice',
        key: 'layoutMode',
        label: 'Keyboard layout',
        options: [
          { value: 'native', label: 'Use my OS layout' },
          { value: 'emulated', label: 'Emulate the course layout on any keyboard' },
        ],
      },
      {
        kind: 'toggle',
        key: 'blockOnError',
        label: 'Stop on error',
        hint: 'The caret waits until you type the right key.',
      },
      { kind: 'toggle', key: 'backspace', label: 'Allow backspace' },
      {
        kind: 'toggle',
        key: 'strictShift',
        label: 'Enforce the opposite-hand Shift',
        hint: 'Capital letters and Shift symbols only count when typed with the Shift key on the other hand.',
      },
    ],
  },
  {
    id: 'display',
    title: 'Display',
    fields: [
      { kind: 'toggle', key: 'showKeyboard', label: 'On-screen keyboard' },
      { kind: 'toggle', key: 'liveStats', label: 'Live speed and accuracy' },
      {
        kind: 'choice',
        key: 'theme',
        label: 'Theme',
        options: THEMES.map(({ id, name }) => ({ value: id, label: name })),
      },
      {
        kind: 'choice',
        key: 'textSize',
        label: 'Lesson text size',
        options: [
          { value: 'xs', label: 'Extra small' },
          { value: 's', label: 'Small' },
          { value: 'm', label: 'Medium' },
          { value: 'l', label: 'Large' },
          { value: 'xl', label: 'Extra large' },
        ],
      },
    ],
  },
  {
    id: 'sound',
    title: 'Sound',
    fields: [
      {
        kind: 'choice',
        key: 'sound',
        label: 'Typing sounds',
        options: [
          { value: 'off', label: 'Off' },
          { value: 'soft', label: 'Soft' },
          { value: 'normal', label: 'Normal' },
          { value: 'loud', label: 'Loud' },
        ],
      },
    ],
  },
];
