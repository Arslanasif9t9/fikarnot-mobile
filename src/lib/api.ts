import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { useAuth } from '@/stores/auth';

/**
 * API base resolution:
 * - EXPO_PUBLIC_API_URL wins when set (required for `expo start --tunnel`,
 *   where hostUri is an exp.direct hostname that can't reach the laptop).
 * - In dev, derive the laptop's LAN IP from the Metro hostUri so a physical
 *   phone on the same Wi-Fi reaches the local Next.js server on :3000.
 *   Android emulators see the host machine as 10.0.2.2, not localhost.
 * - Otherwise: production.
 */
function resolveBaseUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    let host = hostUri?.split(':')[0];
    if (host === 'localhost' || host === '127.0.0.1') {
      if (Platform.OS === 'android') host = '10.0.2.2';
    }
    if (host && !host.endsWith('.exp.direct')) return `http://${host}:3000`;
  }
  return 'https://fikarnot.vercel.app';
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
