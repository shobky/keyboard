import type { Layout, Lesson } from '../../content/types';
import { fingerName, keyForCode } from './keyGuide';

/** Short finger guidance for intro and anchor lessons. */
export const LessonIntro = ({ lesson, layout }: { lesson: Lesson; layout: Layout }) => {
  const targets = lesson.type === 'intro' ? lesson.newKeys.map((id) => keyForCode(layout, id)) : [];
  const hold = lesson.hold ? layout.keys.find((k) => k.code === lesson.hold) : undefined;
  if (targets.length === 0 && !hold) return null;
  return (
    <div className="mb-8 flex flex-col gap-1 text-sm text-sub">
      {targets.map(
        (t) =>
          t && (
            <p key={t.key.code + (t.shift ?? '')}>
              Use your <span className="text-text">{fingerName(t.key.finger)}</span> for{' '}
              <span lang={layout.language} className="text-xl text-main">
                {t.shift ? t.key.shift : t.key.base}
              </span>
              {t.shift && <> and the {t.shift === 'ShiftLeft' ? 'left' : 'right'} Shift</>}.
            </p>
          ),
      )}
      {hold && (
        <p>
          Keep your <span className="text-text">{fingerName(hold.finger)}</span> resting on{' '}
          <span lang={layout.language} className="text-main">
            {hold.base}
          </span>{' '}
          ({hold.code.replace('Key', '')}) the whole lesson.
        </p>
      )}
    </div>
  );
};
