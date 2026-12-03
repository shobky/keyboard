import { Link } from 'react-router-dom';

const COURSES = [
  { id: 'ar', title: 'العربية', subtitle: 'Arabic touch typing · 231 lessons', lang: 'ar' },
  { id: 'en', title: 'English', subtitle: 'English touch typing · 249 lessons', lang: 'en' },
] as const;

export const Home = () => (
  <section className="fade-in">
    <h1 className="mb-2 text-3xl text-text">Learn to type without looking.</h1>
    <p className="mb-10 text-sub">Pick a course. Lessons are short, and Enter always takes you to the next one.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {COURSES.map((c) => (
        <Link
          key={c.id}
          to={`/learn/${c.id}`}
          className="rounded-lg bg-sub-alt p-6 transition-colors hover:bg-sub/30 focus-visible:outline-2 focus-visible:outline-main"
        >
          <div lang={c.lang} className="mb-1 text-3xl text-main">
            {c.title}
          </div>
          <div className="text-sm text-sub">{c.subtitle}</div>
        </Link>
      ))}
    </div>
  </section>
);
