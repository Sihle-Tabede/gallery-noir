import axios from 'axios';
import { bundledMediaPaths } from '../data/media-library';

const TOKEN_KEY = 'gallery-noir:token';
export const SESSION_EXPIRED_EVENT = 'gallery-noir:session-expired';

export const session = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token) => token && sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

const normalizeApiUrl = (value) => {
  const trimmed = String(value || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

export const configuredApiUrl = normalizeApiUrl(import.meta.env.VITE_API_URL);
export const isApiConfigured = configuredApiUrl.length > 0;

// Matches the `/media/...` part of a relative or absolute (API) image URL.
const MEDIA_PATH = /^(?:https?:\/\/[^/]+)?(?:\/api)?(\/media\/[^?#]+)/;

/**
 * Resolves an image URL. Images shipped in public/media are always served by this
 * site, even when the API returns them, so they keep working if the API or its
 * database is unavailable. Only images the site does not include use the API.
 */
export const toMediaUrl = (value) => {
  const source = String(value || '').trim();
  const mediaPath = source.match(MEDIA_PATH)?.[1];
  if (!mediaPath) return source;
  if (bundledMediaPaths.has(mediaPath)) return mediaPath;
  return isApiConfigured && source.startsWith('/media/') ? `${configuredApiUrl}${source}` : source;
};

/** Applies `toMediaUrl` to every image source inside journal HTML. */
export const toMediaHtml = (value) =>
  String(value || '').replace(/(src=)(["'])([^"']+)\2/g, (_, attr, quote, url) => `${attr}${quote}${toMediaUrl(url)}${quote}`);

const api = axios.create({
  baseURL: configuredApiUrl || '/api',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = session.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.code === 'SESSION_EXPIRED') {
      session.clear();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);

export default api;
