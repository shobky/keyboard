import { Link } from 'react-router-dom';
import { isCourseId, type CourseId } from '../../content/catalog';
import { useCourse } from '../../content/useCourse';
import { useT } from '../../i18n/useT';
import { courseProgress, courseTotals } from '../../progress/model';
import { useProgress } from '../../progress/store';
import { resumeLesson } from '../../progress/unlock';
import { ContinueCard } from '../course/ContinueCard';

const COURSES = [
  { id: 'ar', title: 'العربية', subtitle: 'home.ar.subtitle', lessons: 231 },
  { id: 'en', title: 'English', subtitle: 'home.en.subtitle', lessons: 249 },
] as const;

/** Continue where the learner left off, in the course they used last. */
const ResumeLast = ({ courseId }: { courseId: CourseId }) => {
  const data = useCourse(courseId);
  const cp = useProgress((s) => courseProgress(s.progress, courseId));
  const lesson = data && resumeLesson(data.course, cp);
  return lesson ? <ContinueCard courseId={courseId} lesson={lesson} fresh={false} /> : <div className="mb-10 h-20" />;
};

const Bar = ({ done, total }: { done: number; total: number }) => (
  <div className="mt-4 h-1.5 overflow-hidden rounded bg-bg/60">
    <div className="h-full rounded bg-main" style={{ width: `${(done / total) * 100}%` }} />
  </div>
);

export const Home = () => {
  const { t } = useT();
  const progress = useProgress((s) => s.progress);
  const last = progress.lastCourseId ?? undefined;
  return (
    <section className="fade-in">
      <h1 className="mb-2 text-3xl text-text">{t('home.title')}</h1>
      <p className="mb-10 text-sub">{t('home.intro')}</p>
      {isCourseId(last) && <ResumeLast courseId={last} />}
      <div className="grid gap-4 sm:grid-cols-2">
        {COURSES.map((c) => {
          const totals = courseTotals(progress, c.id);
          return (
            <Link
              key={c.id}
              to={`/learn/${c.id}`}
              className="rounded-lg bg-sub-alt p-6 transition-colors hover:bg-sub/30 focus-visible:outline-2 focus-visible:outline-main"
            >
              {/* Course names stay in their own language in both interfaces. */}
              <div lang={c.id} className="mb-1 text-3xl text-main">
                {c.title}
              </div>
              <div className="text-sm text-sub">{t(c.subtitle, { n: c.lessons })}</div>
              {totals.completed > 0 && (
                <>
                  <Bar done={totals.completed} total={c.lessons} />
                  <div className="mt-2 text-xs text-sub">
                    {t('home.progress', { done: totals.completed, total: c.lessons, stars: totals.stars })}
                  </div>
                </>
              )}
            </Link>
          );
        })}
      </div>
      <p className="mt-10 text-xs text-sub">{t('home.savedLocally')}</p>
    </section>
  );
};
