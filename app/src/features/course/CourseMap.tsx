import { Link, useParams } from 'react-router-dom';
import { isCourseId } from '../../content/catalog';
import { useCourse } from '../../content/useCourse';
import type { Lesson } from '../../content/types';

const TYPE_MARK: Partial<Record<Lesson['type'], string>> = { intro: '✦', review: '↻', dynamic: '∿' };

const LessonTile = ({ courseId, lesson }: { courseId: string; lesson: Lesson }) => (
  <Link
    to={`/learn/${courseId}/${lesson.id}`}
    title={lesson.title.en}
    className="flex flex-col rounded bg-sub-alt px-3 py-2 text-sm hover:bg-sub/30 focus-visible:outline-2 focus-visible:outline-main"
  >
    <span className="text-sub">
      {lesson.n} {TYPE_MARK[lesson.type] ?? ''}
    </span>
    <span className="truncate text-text">{lesson.title.en}</span>
  </Link>
);

// M1 shows every lesson unlocked; locking and stars arrive with progress in M2.
export const CourseMap = () => {
  const { course: courseId } = useParams();
  if (!isCourseId(courseId)) return <p className="text-sub">Unknown course.</p>;
  return <CourseMapFor courseId={courseId} />;
};

const CourseMapFor = ({ courseId }: { courseId: 'ar' | 'en' }) => {
  const data = useCourse(courseId);
  if (!data) return <p className="text-sub">Loading…</p>;
  const { course } = data;
  return (
    <section className="fade-in">
      <title>{`${course.title.en} · keyboard`}</title>
      <h1 lang={course.language} className="mb-8 text-3xl text-main">
        {course.title[course.language]}
      </h1>
      {course.sections.map((section) => (
        <div key={section.id} className="mb-8">
          <h2 className="mb-3 text-lg text-text">
            <bdi>{section.title.en}</bdi>{' '}
            <span className="text-sub">
              · <bdi lang="ar">{section.title.ar}</bdi>
            </span>
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {section.lessons.map((lesson) => (
              <LessonTile key={lesson.id} courseId={courseId} lesson={lesson} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
};
