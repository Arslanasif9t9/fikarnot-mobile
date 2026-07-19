import { useAuth } from '@/stores/auth';

/**
 * The deployed backend. Note this is NOT `fikarnot.vercel.app` — that hostname
 * sits behind Vercel Deployment Protection and answers every request with a
 * 302 to the Vercel SSO login, which a phone cannot satisfy. This alias tracks
 * the same production deployment and is publicly reachable.
 */
export const PRODUCTION_API_URL = 'https://fikarnot-six.vercel.app';

/**
 * The app always talks to the deployed backend — in Expo Go too, so a tester's
 * phone needs nothing but the QR code (no laptop, no LAN, no dev server).
 * Set EXPO_PUBLIC_API_URL to point a build at a local server instead.
 */
function resolveBaseUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  return PRODUCTION_API_URL;
}

export const API_BASE = resolveBaseUrl();

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message?: string) {
    super(message ?? code);
    this.status = status;
    this.code = code;
  }
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Skip the Authorization header (auth endpoints). */
  anonymous?: boolean;
  signal?: AbortSignal;
};

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, anonymous = false, signal } = options;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (!anonymous) {
    const token = useAuth.getState().token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/mobile${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw e;
    throw new ApiError(0, 'network', 'Network request failed');
  }

  if (res.status === 401 && !anonymous) {
    // Token expired/revoked → drop the session; the auth gate redirects.
    void useAuth.getState().logout();
  }

  let data: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err = (data ?? {}) as { error?: string; message?: string };
    throw new ApiError(res.status, err.error ?? `http_${res.status}`, err.message);
  }

  return data as T;
}
