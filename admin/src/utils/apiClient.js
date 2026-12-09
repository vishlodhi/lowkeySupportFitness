import { parseJsonSafe } from './formatters';

export const ENV_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const IS_LOCALHOST =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
export const WEBSITE_URL =
  import.meta.env.VITE_SITE_URL || (IS_LOCALHOST ? 'http://localhost:5173' : '');

export async function apiRequest(apiBase, token, path, options = {}, onUnauthorized = null) {
  const res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await parseJsonSafe(res);
  if (res.status === 401) {
    if (onUnauthorized) onUnauthorized();
    throw new Error(data.error || 'Session expired');
  }
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}
