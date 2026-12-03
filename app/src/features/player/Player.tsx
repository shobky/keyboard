import { VOLUME } from '../../audio/recipes';
import { computeStars, cursorOf, isFinished, stats } from '../../engine';
import type { Course, Layout, Lesson } from '../../content/types';
import { useSettings } from '../../settings/store';
import { useT } from '../../i18n/useT';
import { resultAnnouncement } from './announce';
import { keyForText } from './keyGuide';
import { missFeedback } from './missFeedback';
import { NextKeyHint } from './NextKeyHint';
import { OnScreenKeyboard } from './OnScreenKeyboard';
import { Results } from './Results';
import { TypingText } from './TypingText';
import { useRecordAttempt } from './useRecordAttempt';
import { useTyping } from './useTyping';
import { WrongLayoutBanner } from './WrongLayoutBanner';

type Props = {
  readonly course: Course;
  readonly layout: Layout;
  readonly lesson: Lesson;
  readonly text: string;
  readonly onNext: () => void;
  readonly onRetry: () => void;
  readonly onMap: () => void;
};

export const Player = ({ course, layout, lesson, text, onNext, onRetry, onMap }: Props) => {
  const settings = useSettings();
  const { t } = useT();
  const { state, wrongLayout, shiftHint } = useTyping(text, layout, settings, onRetry, lesson);
  // oxlint-disable-next-line react/purity -- live WPM reads the clock on each keystroke render; final stats pin to finishedAt
  const live = stats(state, performance.now());
  const done = isFinished(state);
  const cursor = cursorOf(state);
  const grade = lesson.scored && lesson.targets ? computeStars(live, lesson.targets) : null;
  const announcement = resultAnnouncement(live, grade, t);
  useRecordAttempt(course.id, lesson.id, state.finishedAt, live, grade);
  const target = done ? null : keyForText(layout, state.expected.slice(cursor, cursor + 3), lesson);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-6 text-xl text-main" aria-hidden={!state.startedAt}>
        {settings.liveStats && (
          <>
            <span>
              {live.wpm.toFixed(0)} {t('stats.wpm')}
            </span>
            <span>{live.accuracy.toFixed(0)}%</span>
          </>
        )}
        <span className="text-sub">
          {cursor}/{state.expected.length}
        </span>
      </div>
      {wrongLayout && <WrongLayoutBanner onEmulate={() => settings.set({ layoutMode: 'emulated' })} />}
      <TypingText state={state} rtl={course.rtl} lang={course.language} size={settings.textSize} />
      <output className="block min-h-5 text-sm text-error">
        {shiftHint && t('lesson.shiftHint', { side: t(shiftHint === 'ShiftLeft' ? 'side.left' : 'side.right') })}
      </output>
      {done ? (
        <Results
          stats={live}
          targets={lesson.scored ? lesson.targets : null}
          errors={state.errors}
          lang={course.language}
          volume={VOLUME[settings.sound]}
          onNext={onNext}
          onRetry={onRetry}
          onMap={onMap}
        />
      ) : (
        settings.showKeyboard && (
          <div className="flex flex-col gap-3">
            <NextKeyHint target={target} language={layout.language} />
            <OnScreenKeyboard
              layout={layout}
              target={target}
              hold={lesson.hold}
              miss={missFeedback(state)}
              showHands={settings.showHands}
            />
          </div>
        )
      )}
      {!state.startedAt && <p className="text-center text-sm text-sub">{t('lesson.start')}</p>}
      <output aria-live="polite" className="sr-only">
        {done ? announcement : ''}
      </output>
    </div>
  );
};
