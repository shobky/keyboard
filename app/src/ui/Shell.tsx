import { Link, Outlet } from 'react-router-dom';
import { SettingsBar } from './SettingsBar';

export const Shell = () => (
  <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-6">
    <header className="mb-10 flex items-center justify-between gap-4">
      <Link to="/" className="text-2xl text-text hover:text-main">
        <span className="text-main">⌨</span> keyboard
      </Link>
      <SettingsBar />
    </header>
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);
