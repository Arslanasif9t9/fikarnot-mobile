import { useQuery } from '@tanstack/react-query';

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
  /** Signup step only — the new account's password. */
  password?: string;
  /** Signup step only — an optional referral code the user entered. */
  referralCode?: string;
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

export type SessionResponse = {
  ok: true;
  token: string;
  user: AuthUser & { preferredLanguage: string; roleKeys: string[] };
};

/** Stores a token+user pair returned by any of the sign-in endpoints. */
async function adoptSession(res: SessionResponse) {
  await useAuth.getState().setSession(res.token, {
    id: res.user.id,
    name: res.user.name,
    email: res.user.email,
    phone: res.user.phone,
    role: res.user.roleKeys?.[0] ?? 'customer',
  });
  return res;
}

/** The everyday sign-in: email + password, no code. */
export async function loginWithPassword(email: string, password: string) {
  return adoptSession(
    await api<SessionResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
      anonymous: true,
    }),
  );
}

/** Starts "forgot password" — the server always reports ok, so the screen
 *  moves on to the code step whether or not the address is registered. */
export function requestPasswordReset(email: string) {
  return api<{ ok: true; devCode?: string }>('/auth/forgot', {
    method: 'POST',
    body: { email },
    anonymous: true,
  });
}

/** Finishes "forgot password" and signs in with the new password. */
export async function resetPassword(input: {
  email: string;
  code: string;
  password: string;
}) {
  return adoptSession(
    await api<SessionResponse>('/auth/reset', {
      method: 'POST',
      body: input,
      anonymous: true,
    }),
  );
}

/** Changes the password of the signed-in user (Settings). `currentPassword`
 *  may be empty for an account that has never set one. */
export function changePassword(currentPassword: string, newPassword: string) {
  return api<{ ok: true }>('/auth/password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export type MeResponse = {
  ok: true;
  user: AuthUser & {
    preferredLanguage: string;
    roleKeys: string[];
    /** Marketing: the user's referral code, available discount ("chhoot", PKR)
     *  and the current referral reward amount. */
    referralCode?: string | null;
    availableCredit?: number;
    referralReward?: number;
    /** Loyalty stamp: completed orders, cadence, and reward amount. */
    completedCount?: number;
    loyaltyEveryN?: number;
    loyaltyReward?: number;
  };
  unreadCount: number;
};

export function fetchMe() {
  return api<MeResponse>('/me');
}

/** Live profile incl. referral code + available discount. Cached like other
 *  queries; only runs when signed in. */
export function useMe() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    enabled: !!token,
  });
}

export async function logout() {
  try {
    await api('/auth/logout', { method: 'POST', body: {} });
  } catch {
    // Token may already be dead — local logout still proceeds.
  }
  await useAuth.getState().logout();
}
