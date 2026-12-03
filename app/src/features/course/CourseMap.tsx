import { Link, useParams } from 'react-router-dom';
import { isCourseId } from '../../content/catalog';
import { useCourse } from '../../content/useCourse';
import type { Lesson } from '../../content/types';
import type { Locale } from '../../i18n/format';
import { useT } from '../../i18n/useT';
import { BilingualTitle } from '../../ui/BilingualTitle';

const TYPE_MARK: Partial<Record<Lesson['type'], string>> = { intro: '✦', review: '↻', dynamic: '∿' };

const LessonTile = ({ courseId, lesson, locale }: { courseId: string; lesson: Lesson; locale: Locale }) => (
  <Link
    to={`/learn/${courseId}/${lesson.id}`}
    title={lesson.title[locale]}
    className="flex flex-col rounded bg-sub-alt px-3 py-2 text-sm hover:bg-sub/30 focus-visible:outline-2 focus-visible:outline-main"
  >
    <span className="text-sub">
      {lesson.n} {TYPE_MARK[lesson.type] ?? ''}
    </span>
    <span lang={locale} className="truncate text-text">
      {lesson.title[locale]}
    </span>
  </Link>
);

// M1 shows every lesson unlocked; locking and stars arrive with progress in M2.
export const CourseMap = () => {
  const { course: courseId } = useParams();
  const { t } = useT();
  if (!isCourseId(courseId)) return <p className="text-sub">{t('common.unknownCourse')}</p>;
  return <CourseMapFor courseId={courseId} />;
};

const CourseMapFor = ({ courseId }: { courseId: 'ar' | 'en' }) => {
  const data = useCourse(courseId);
  const { t, locale } = useT();
  if (!data) return <p className="text-sub">{t('common.loading')}</p>;
  const { course } = data;
  return (
    <section className="fade-in">
      <title>{`${course.title[locale]} · ${t('brand')}`}</title>
      <h1 lang={course.language} className="mb-8 text-3xl text-main">
        {course.title[course.language]}
      </h1>
      {course.sections.map((section) => (
        <div key={section.id} className="mb-8">
          <h2 className="mb-3 text-lg text-text">
            <BilingualTitle title={section.title} locale={locale} />
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {section.lessons.map((lesson) => (
              <LessonTile key={lesson.id} courseId={courseId} lesson={lesson} locale={locale} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};
