import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Lesson } from '../../content/types';
import { useT } from '../../i18n/useT';

type Props = { readonly courseId: string; readonly lesson: Lesson; readonly fresh: boolean };

/** Enter opens the lesson, unless focus is on another control that Enter already activates. */
const useEnterOpens = (url: string) => {
  const navigate = useNavigate();
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      e.preventDefault();
      navigate(url);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, url]);
};

/** The one clear next step: the lesson to continue with (or start with), opened by Enter. */
export const ContinueCard = ({ courseId, lesson, fresh }: Props) => {
  const { t, locale } = useT();
  const url = `/learn/${courseId}/${lesson.id}`;
  useEnterOpens(url);
  return (
    <Link
      to={url}
      className="mb-10 flex items-center justify-between gap-4 rounded-lg bg-main px-5 py-4 text-bg transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
    >
      <span>
        <span className="block text-sm opacity-80">{t(fresh ? 'map.start' : 'map.continue')}</span>
        <span className="text-xl">
          {lesson.n}. <bdi lang={locale}>{lesson.title[locale]}</bdi>
        </span>
      </span>
      <span className="text-sm opacity-80">{t('map.enter')}</span>
    </Link>
  );
};
