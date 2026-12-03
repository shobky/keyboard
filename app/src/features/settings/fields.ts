import type { MessageKey } from '../../i18n/translate';
import type { CHOICES, ChoiceKey, Settings } from '../../settings/schema';
import { THEME_IDS } from '../../theme/themes';

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

type Option<K extends ChoiceKey> = { readonly value: (typeof CHOICES)[K][number]; readonly label: MessageKey };

// Choice fields cover every key in CHOICES, so a new choice setting only needs its CHOICES entry and a field here.
type ChoiceField = {
  [K in ChoiceKey]: {
    readonly kind: 'choice';
    readonly key: K;
    readonly label: MessageKey;
    readonly hint?: MessageKey;
    readonly options: readonly Option<K>[];
  };
}[ChoiceKey];

export type Field =
  | { readonly kind: 'toggle'; readonly key: BoolKey; readonly label: MessageKey; readonly hint?: MessageKey }
  | ChoiceField;

export type FieldGroup = { readonly id: string; readonly title: MessageKey; readonly fields: readonly Field[] };

export const FIELD_GROUPS: readonly FieldGroup[] = [
  {
    id: 'typing',
    title: 'settings.group.typing',
    fields: [
      {
        kind: 'choice',
        key: 'layoutMode',
        label: 'settings.layoutMode',
        options: [
          { value: 'native', label: 'settings.layoutMode.native' },
          { value: 'emulated', label: 'settings.layoutMode.emulated' },
        ],
      },
      { kind: 'toggle', key: 'blockOnError', label: 'settings.blockOnError', hint: 'settings.blockOnError.hint' },
      { kind: 'toggle', key: 'backspace', label: 'settings.backspace' },
      { kind: 'toggle', key: 'strictShift', label: 'settings.strictShift', hint: 'settings.strictShift.hint' },
    ],
  },
  {
    id: 'display',
    title: 'settings.group.display',
    fields: [
      { kind: 'toggle', key: 'showKeyboard', label: 'settings.showKeyboard' },
      { kind: 'toggle', key: 'showHands', label: 'settings.showHands', hint: 'settings.showHands.hint' },
      { kind: 'toggle', key: 'liveStats', label: 'settings.liveStats' },
      {
        kind: 'choice',
        key: 'theme',
        label: 'settings.theme',
        options: THEME_IDS.map((id) => ({ value: id, label: `theme.${id}` as const })),
      },
      {
        kind: 'choice',
        key: 'textSize',
        label: 'settings.textSize',
        options: (['xs', 's', 'm', 'l', 'xl'] as const).map((size) => ({
          value: size,
          label: `textSize.${size}` as const,
        })),
      },
    ],
  },
  {
    id: 'sound',
    title: 'settings.group.sound',
    fields: [
      {
        kind: 'choice',
        key: 'sound',
        label: 'settings.sound',
        options: (['off', 'soft', 'normal', 'loud'] as const).map((level) => ({
          value: level,
          label: `sound.${level}` as const,
        })),
      },
    ],
  },
  {
    id: 'language',
    title: 'settings.group.language',
    fields: [
      {
        kind: 'choice',
        key: 'uiLanguage',
        label: 'settings.language',
        // Each language is named in itself, whatever the interface language.
        options: [
          { value: 'en', label: 'language.en' },
          { value: 'ar', label: 'language.ar' },
        ],
      },
    ],
  },
];
