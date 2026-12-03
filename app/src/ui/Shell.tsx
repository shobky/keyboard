import { useEffect } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useFocus } from './focus';
import { SettingsBar } from './SettingsBar';

const wake = () => {
  if (useFocus.getState().typing) useFocus.getState().setTyping(false);
};

export const Shell = () => {
  const typing = useFocus((s) => s.typing);
  // Moving the mouse brings the chrome back (focus mode).
  useEffect(() => {
    window.addEventListener('mousemove', wake);
    return () => window.removeEventListener('mousemove', wake);
  }, []);
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-6">
      <header
        onFocus={wake}
        className={`mb-10 flex items-center justify-between gap-4 motion-safe:transition-opacity motion-safe:duration-300 ${
          typing ? 'pointer-events-none opacity-0' : ''
        }`}
      >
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
};
