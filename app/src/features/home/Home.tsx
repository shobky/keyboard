import { Link } from 'react-router-dom';
import { useT } from '../../i18n/useT';

const COURSES = [
  { id: 'ar', title: 'العربية', subtitle: 'home.ar.subtitle', lessons: 231 },
  { id: 'en', title: 'English', subtitle: 'home.en.subtitle', lessons: 249 },
] as const;

export const Home = () => {
  const { t } = useT();
  return (
    <section className="fade-in">
      <h1 className="mb-2 text-3xl text-text">{t('home.title')}</h1>
      <p className="mb-10 text-sub">{t('home.intro')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {COURSES.map((c) => (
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
          </Link>
        ))}
      </div>
    </section>
  );
};
