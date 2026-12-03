import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/vazirmatn/400.css';
import '@fontsource/vazirmatn/600.css';
import '@fontsource/roboto-mono/400.css';
import './index.css';
import { App } from './App';
import { useSettings } from './settings/store';
import { applyTheme } from './theme/applyTheme';
import { themeById } from './theme/themes';

// Before the first render, so a stored theme shows without a flash of the default.
applyTheme(themeById(useSettings.getState().theme));
useSettings.subscribe((s, prev) => {
  if (s.theme !== prev.theme) applyTheme(themeById(s.theme));
});

const root = document.getElementById('root');
if (!root) throw new Error('#root is missing from index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
