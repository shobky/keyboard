import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Shell } from './ui/Shell';
import { Home } from './features/home/Home';
import { CourseMap } from './features/course/CourseMap';
import { LessonPage } from './features/player/LessonPage';
import { SettingsPage } from './features/settings/SettingsPage';

export const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="learn/:course" element={<CourseMap />} />
        <Route path="learn/:course/:lessonId" element={<LessonPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<p className="text-sub">Page not found.</p>} />
      </Route>
    </Routes>
  </BrowserRouter>
);
