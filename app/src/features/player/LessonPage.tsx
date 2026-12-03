import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { isCourseId, type CourseId } from '../../content/catalog';
import { findLesson, nextLesson, sectionOf } from '../../content/lessons';
import { useCourse } from '../../content/useCourse';
import { dirOf } from '../../i18n/format';
import { useT } from '../../i18n/useT';
import { lessonRecord } from '../../progress/model';
import { useProgress } from '../../progress/store';
import { BilingualTitle } from '../../ui/BilingualTitle';
import { LessonIntro } from './LessonIntro';
import { Player } from './Player';

export const LessonPage = () => {
  const { course: courseId, lessonId = '' } = useParams();
  const { t } = useT();
  if (!isCourseId(courseId)) return <p className="text-sub">{t('common.unknownCourse')}</p>;
  return <LessonFor courseId={courseId} lessonId={lessonId} />;
};

const LessonFor = ({ courseId, lessonId }: { courseId: CourseId; lessonId: string }) => {
  const data = useCourse(courseId);
  const navigate = useNavigate();
  const { t, locale } = useT();
  const [attempt, setAttempt] = useState(0);
  const best = useProgress((s) => lessonRecord(s.progress, courseId, lessonId));
  useEffect(() => useProgress.getState().open(courseId, lessonId), [courseId, lessonId]);
  const mapUrl = `/learn/${courseId}`;
  const onRetry = useCallback(() => setAttempt((a) => a + 1), []);
  const onMap = useCallback(() => navigate(mapUrl), [navigate, mapUrl]);
  const onNext = useCallback(() => {
    const next = data && nextLesson(data.course, lessonId);
    navigate(next ? `${mapUrl}/${next.id}` : mapUrl);
  }, [data, lessonId, mapUrl, navigate]);

  if (!data) return <p className="text-sub">{t('common.loading')}</p>;
  const { course, layout } = data;
  const lesson = findLesson(course, lessonId);
  if (!lesson) return <p className="text-sub">{t('common.lessonNotFound')}</p>;
  const section = sectionOf(course, lesson.id);

  return (
    <section className="fade-in">
      <title>{`${lesson.n}. ${lesson.title[locale]} · ${t('brand')}`}</title>
      <div className="mb-3 flex items-baseline justify-between gap-4 text-sm text-sub">
        <Link to={mapUrl} className="hover:text-text focus-visible:outline-2 focus-visible:outline-main">
          {dirOf(locale) === 'rtl' ? '→' : '←'} <bdi lang={locale}>{section?.title[locale]}</bdi>
        </Link>
        <span>
          {t('lesson.meta', { n: lesson.n, type: t(`type.${lesson.type}`) })}
          {best &&
            lesson.scored &&
            ` · ${t('lesson.best', { stars: '★'.repeat(best.stars) || '—', wpm: best.bestWpm })}`}
        </span>
      </div>
      <h1 className="mb-2 text-2xl text-text">
        <BilingualTitle title={lesson.title} locale={locale} />
      </h1>
      <LessonIntro lesson={lesson} layout={layout} />
      {lesson.text === null ? (
        <p className="text-sub">{t('lesson.dynamicSoon')}</p>
      ) : (
        <Player
          key={`${lesson.id}:${attempt}`}
          course={course}
          layout={layout}
          lesson={lesson}
          text={lesson.text}
          onNext={onNext}
          onRetry={onRetry}
          onMap={onMap}
        />
      )}
    </section>
  );
};
