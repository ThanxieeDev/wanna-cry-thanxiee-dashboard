import { supabase } from './supabase';

const baseUrl = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function apiConfigured() {
  return Boolean(baseUrl);
}

export async function apiRequest(path, options = {}) {
  if (!baseUrl) throw new Error('Bot API URL is not configured. Set VITE_API_BASE_URL in Vercel.');
  const { auth = true, body, headers = {}, ...rest } = options;
  const requestHeaders = { Accept: 'application/json', ...headers };
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (auth) {
    if (!supabase) throw new Error('Supabase is not configured. Add the public Supabase URL and anon key in Vercel.');
    const { data, error } = await supabase.auth.getSession();
    if (error) throw new Error(error.message);
    const token = data?.session?.access_token;
    if (!token) throw new Error('Please sign in before using this feature.');
    requestHeaders.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
    ...rest,
    headers: requestHeaders,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
  return payload;
}

export async function getBotHealth() {
  return apiRequest('/health', { auth: false });
}
