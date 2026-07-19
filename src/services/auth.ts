import { api } from '@/lib/api';
import { useAuth, type AuthUser } from '@/stores/auth';

export type RequestCodeResponse = {
  ok: true;
  isNewUser: boolean;
  /** Present only in dev/beta builds of the backend (DEV_SHOW_OTP). */
  devCode?: string;
};

export function requestCode(email: string) {
  return api<RequestCodeResponse>('/auth/request-code', {
    method: 'POST',
    body: { email },
    anonymous: true,
  });
}

export type VerifyResponse = {
  ok: true;
  needsSignup?: boolean;
  token?: string;
  isNewUser?: boolean;
  user?: AuthUser & { preferredLanguage: string; roleKeys: string[] };
};

export async function verifyCode(input: {
  email: string;
  code: string;
  name?: string;
  phone?: string;
  language?: 'ur' | 'en';
}): Promise<VerifyResponse> {
  const res = await api<VerifyResponse>('/auth/verify', {
    method: 'POST',
    body: input,
    anonymous: true,
  });
  if (res.token && res.user) {
    await useAuth.getState().setSession(res.token, {
      id: res.user.id,
      name: res.user.name,
      email: res.user.email,
      phone: res.user.phone,
      role: res.user.roleKeys?.[0] ?? 'customer',
    });
  }
  return res;
}

export type MeResponse = {
  ok: true;
  user: AuthUser & { preferredLanguage: string; roleKeys: string[] };
  unreadCount: number;
};

export function fetchMe() {
  return api<MeResponse>('/me');
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST', body: {} });
  } catch {
    // Token may already be dead — local logout still proceeds.
  }
  await useAuth.getState().logout();
}
