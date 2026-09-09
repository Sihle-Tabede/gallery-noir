import axios from 'axios';

const normalizeApiUrl = (value) => {
  const trimmed = String(value || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
};

export const configuredApiUrl = normalizeApiUrl(import.meta.env.VITE_API_URL);

export const isApiConfigured = configuredApiUrl.length > 0;

export const toMediaUrl = (value) => {
  const source = String(value || '').trim();
  if (!source || !isApiConfigured || !source.startsWith('/media/')) return source;
  return `${configuredApiUrl}${source}`;
};

export const toMediaHtml = (value) => {
  const html = String(value || '');
  if (!isApiConfigured) return html;
  return html.replace(/(["'])\/media\//g, `$1${configuredApiUrl}/media/`);
};

const api = axios.create({
  baseURL: configuredApiUrl || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('gallery-noir:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(response => response, error => {
  if (error.response?.data?.code === 'SESSION_EXPIRED') {
    sessionStorage.removeItem('gallery-noir:token');
    window.dispatchEvent(new Event('gallery-noir:session-expired'));
  }
  return Promise.reject(error);
});

export default api;
