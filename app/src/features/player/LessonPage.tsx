import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { isCourseId, type CourseId } from '../../content/catalog';
import { findLesson, nextLesson, sectionOf } from '../../content/lessons';
import { useCourse } from '../../content/useCourse';
import { LessonIntro } from './LessonIntro';
import { Player } from './Player';

export const LessonPage = () => {
  const { course: courseId, lessonId = '' } = useParams();
  if (!isCourseId(courseId)) return <p className="text-sub">Unknown course.</p>;
  return <LessonFor courseId={courseId} lessonId={lessonId} />;
};

const LessonFor = ({ courseId, lessonId }: { courseId: CourseId; lessonId: string }) => {
  const data = useCourse(courseId);
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const mapUrl = `/learn/${courseId}`;
  const onRetry = useCallback(() => setAttempt((a) => a + 1), []);
  const onMap = useCallback(() => navigate(mapUrl), [navigate, mapUrl]);
  const onNext = useCallback(() => {
    const next = data && nextLesson(data.course, lessonId);
    navigate(next ? `${mapUrl}/${next.id}` : mapUrl);
  }, [data, lessonId, mapUrl, navigate]);

  if (!data) return <p className="text-sub">Loading…</p>;
  const { course, layout } = data;
  const lesson = findLesson(course, lessonId);
  if (!lesson) return <p className="text-sub">Lesson not found.</p>;

  return (
    <section className="fade-in">
      <title>{`${lesson.n}. ${lesson.title.en} · keyboard`}</title>
      <div className="mb-6 flex items-baseline justify-between gap-4 text-sm text-sub">
        <Link to={mapUrl} className="hover:text-text focus-visible:outline-2 focus-visible:outline-main">
          ← {sectionOf(course, lesson.id)?.title.en}
        </Link>
        <span>
          lesson {lesson.n} · {lesson.type}
        </span>
      </div>
      <h1 className="mb-2 text-2xl text-text">
        <bdi>{lesson.title.en}</bdi>{' '}
        <span className="text-sub">
          · <bdi lang="ar">{lesson.title.ar}</bdi>
        </span>
      </h1>
      <LessonIntro lesson={lesson} layout={layout} />
      {lesson.text === null ? (
        <p className="text-sub">Dynamic practice is generated from your weakest keys; it arrives in M4.</p>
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
