import { Link } from 'react-router-dom';
import type { Lesson } from '../../content/types';
import type { Locale } from '../../i18n/format';
import { useT } from '../../i18n/useT';
import type { LessonRecord } from '../../progress/model';

const TYPE_MARK: Partial<Record<Lesson['type'], string>> = { intro: '✦', review: '↻', dynamic: '∿' };

export type TileState = 'locked' | 'open' | 'next';

type Props = {
  readonly courseId: string;
  readonly lesson: Lesson;
  readonly locale: Locale;
  readonly record: LessonRecord | undefined;
  readonly state: TileState;
};

const Score = ({ lesson, record }: { lesson: Lesson; record: LessonRecord | undefined }) => {
  const { t } = useT();
  if (!record?.completed) return null;
  if (!lesson.scored) return <span className="text-main">✓</span>;
  return (
    <span className="text-main" title={t('results.stars', { n: record.stars })}>
      {'★'.repeat(record.stars)}
      <span className="text-sub/60">{'★'.repeat(5 - record.stars)}</span>
    </span>
  );
};

const BASE = 'flex flex-col rounded px-3 py-2 text-sm';

/** One lesson on the course map: its number, title and best stars; locked lessons are not links. */
export const LessonTile = ({ courseId, lesson, locale, record, state }: Props) => {
  const { t } = useT();
  const head = (
    <span className="flex items-center justify-between gap-2 text-sub">
      <span>
        {lesson.n} {TYPE_MARK[lesson.type] ?? ''}
      </span>
      {state === 'locked' ? <span aria-label={t('map.locked')}>🔒</span> : <Score lesson={lesson} record={record} />}
    </span>
  );
  const title = (
    <span lang={locale} className="truncate">
      {lesson.title[locale]}
    </span>
  );
  if (state === 'locked') {
    return (
      <div className={`${BASE} bg-sub-alt/40 text-sub/70`} title={t('map.lockedHint')}>
        {head}
        {title}
      </div>
    );
  }
  return (
    <Link
      to={`/learn/${courseId}/${lesson.id}`}
      title={lesson.title[locale]}
      aria-current={state === 'next' ? 'step' : undefined}
      className={`${BASE} text-text hover:bg-sub/30 focus-visible:outline-2 focus-visible:outline-main ${
        state === 'next' ? 'bg-sub-alt ring-2 ring-main' : 'bg-sub-alt'
      }`}
    >
      {head}
      {title}
    </Link>
  );
};
