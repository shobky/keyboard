import { useParams } from 'react-router-dom';
import { isCourseId, type CourseId } from '../../content/catalog';
import { useCourse } from '../../content/useCourse';
import { useT } from '../../i18n/useT';
import { courseProgress, courseTotals } from '../../progress/model';
import { useProgress } from '../../progress/store';
import { resumeLesson, unlockedIds } from '../../progress/unlock';
import { BilingualTitle } from '../../ui/BilingualTitle';
import { ContinueCard } from './ContinueCard';
import { LessonTile, type TileState } from './LessonTile';

export const CourseMap = () => {
  const { course: courseId } = useParams();
  const { t } = useT();
  if (!isCourseId(courseId)) return <p className="text-sub">{t('common.unknownCourse')}</p>;
  return <CourseMapFor courseId={courseId} />;
};

const CourseMapFor = ({ courseId }: { courseId: CourseId }) => {
  const data = useCourse(courseId);
  const progress = useProgress((s) => s.progress);
  const { t, locale } = useT();
  if (!data) return <p className="text-sub">{t('common.loading')}</p>;
  const { course } = data;
  const cp = courseProgress(progress, courseId);
  const open = unlockedIds(course, cp);
  const next = resumeLesson(course, cp);
  const totals = courseTotals(progress, courseId);
  const stateOf = (id: string): TileState => (id === next?.id ? 'next' : open.has(id) ? 'open' : 'locked');
  return (
    <section className="fade-in">
      <title>{`${course.title[locale]} · ${t('brand')}`}</title>
      <h1 lang={course.language} className="mb-2 text-3xl text-main">
        {course.title[course.language]}
      </h1>
      <p className="mb-6 text-sm text-sub">
        {t('map.summary', { done: totals.completed, total: course.lessonCount, stars: totals.stars })}
      </p>
      {next && <ContinueCard courseId={courseId} lesson={next} fresh={totals.completed === 0} />}
      {course.sections.map((section) => {
        const done = section.lessons.filter((l) => cp.lessons[l.id]?.completed).length;
        return (
          <div key={section.id} className="mb-8">
            <h2 className="mb-3 flex items-baseline justify-between gap-4 text-lg text-text">
              <BilingualTitle title={section.title} locale={locale} />
              <span className="text-sm text-sub">
                {done}/{section.lessons.length}
              </span>
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {section.lessons.map((lesson) => (
                <LessonTile
                  key={lesson.id}
                  courseId={courseId}
                  lesson={lesson}
                  locale={locale}
                  record={cp.lessons[lesson.id]}
                  state={stateOf(lesson.id)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
};
