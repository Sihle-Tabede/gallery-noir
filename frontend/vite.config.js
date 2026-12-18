import process from 'node:process';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { sitePlugin } from './scripts/sitePlugin.js';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build') {
    let url;
    try { url = new URL(env.VITE_API_URL); } catch {
      throw new Error('VITE_API_URL must be the HTTPS backend URL before building.');
    }
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash
        || !['', '/', '/api', '/api/'].includes(url.pathname)
        || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname)) {
      throw new Error('VITE_API_URL must be a public HTTPS backend origin, optionally ending in /api.');
    }
  }
  return {
    plugins: [react(), sitePlugin((env.VITE_SITE_URL || 'https://gallery-noir.onrender.com').replace(/\/+$/, ''))],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  };
});
