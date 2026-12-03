import type { Layout, Lesson } from '../../content/types';
import { T, useT } from '../../i18n/useT';
import { keyForCode } from './keyGuide';

/** Short finger guidance for intro and anchor lessons. */
export const LessonIntro = ({ lesson, layout }: { lesson: Lesson; layout: Layout }) => {
  const { t } = useT();
  const targets = lesson.type === 'intro' ? lesson.newKeys.map((id) => keyForCode(layout, id)) : [];
  const hold = lesson.hold ? layout.keys.find((k) => k.code === lesson.hold) : undefined;
  if (targets.length === 0 && !hold) return null;
  return (
    <div className="mb-4 flex flex-col gap-1 text-sm text-sub">
      {targets.map(
        (target) =>
          target && (
            <p key={target.key.code + (target.shift ?? '')}>
              <T
                k={target.shift ? 'intro.useShift' : 'intro.use'}
                params={{
                  finger: <span className="text-text">{t(`finger.${target.key.finger}`)}</span>,
                  key: (
                    <span lang={layout.language} className="text-xl text-main">
                      {target.shift ? target.key.shift : target.key.base}
                    </span>
                  ),
                  side: t(target.shift === 'ShiftLeft' ? 'side.left' : 'side.right'),
                }}
              />
            </p>
          ),
      )}
      {hold && (
        <p>
          <T
            k="intro.hold"
            params={{
              finger: <span className="text-text">{t(`finger.${hold.finger}`)}</span>,
              key: (
                <span lang={layout.language} className="text-main">
                  {hold.base}
                </span>
              ),
              code: hold.code.replace('Key', ''),
            }}
          />
        </p>
      )}
    </div>
  );
};
