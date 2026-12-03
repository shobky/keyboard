import { T, useT } from '../../i18n/useT';
import type { KeyTarget } from './keyGuide';

/** One line above the keyboard naming the next key and the finger that presses it. */
export const NextKeyHint = ({ target, language }: { target: KeyTarget | null; language: string }) => {
  const { t } = useT();
  if (!target) return <p className="min-h-6" />;
  const glyph = (target.shift ? target.key.shift : target.key.base).trim();
  return (
    <p className="min-h-6 text-center text-sm text-sub" aria-hidden="true">
      <T
        k={target.shift ? 'hint.nextShift' : 'hint.next'}
        params={{
          key: (
            <span lang={glyph ? language : 'en'} className="mx-1 rounded bg-main px-2 py-0.5 text-lg text-bg">
              {glyph || t('keycap.Space')}
            </span>
          ),
          finger: <span className="text-text">{t(`finger.${target.key.finger}`)}</span>,
          side: t(target.shift === 'ShiftLeft' ? 'side.left' : 'side.right'),
        }}
      />
    </p>
  );
};
