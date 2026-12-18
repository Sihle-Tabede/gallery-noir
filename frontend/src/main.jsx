import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/global.css';

// After a deploy, a page that was already open asks for files that no longer exist.
// Reload once to get the new version; a second failure is left to the ErrorBoundary.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'gallery-noir:reloaded-at';
  if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return;
  sessionStorage.setItem(key, String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

// Seo.jsx sets these per page from here on.
document.querySelectorAll('[data-static]').forEach((tag) => tag.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
