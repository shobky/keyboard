import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useT } from './i18n/useT';
import { Shell } from './ui/Shell';
import { Home } from './features/home/Home';
import { CourseMap } from './features/course/CourseMap';
import { LessonPage } from './features/player/LessonPage';
import { SettingsPage } from './features/settings/SettingsPage';

const NotFound = () => {
  const { t } = useT();
  return <p className="text-sub">{t('common.pageNotFound')}</p>;
};

export const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="learn/:course" element={<CourseMap />} />
        <Route path="learn/:course/:lessonId" element={<LessonPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
