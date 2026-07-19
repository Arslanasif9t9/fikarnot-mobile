import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';

const TOKEN_KEY = 'fikarnot-token';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  /** True once we've attempted to load the token from secure storage. */
  hydrated: boolean;
  setSession: (token: string, user: AuthUser) => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
};

// SecureStore is unavailable on web (dev preview) — fall back to localStorage.
async function storeToken(token: string | null) {
  if (Platform.OS === 'web') {
    if (token === null) localStorage.removeItem(TOKEN_KEY);
    else localStorage.setItem(TOKEN_KEY, token);
    return;
  }
  if (token === null) await SecureStore.deleteItemAsync(TOKEN_KEY);
  else await SecureStore.setItemAsync(TOKEN_KEY, token);
}

async function loadToken(): Promise<string | null> {
  if (Platform.OS === 'web') return localStorage.getItem(TOKEN_KEY);
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export const useAuth = create<AuthState>()((set) => ({
  token: null,
  user: null,
  hydrated: false,
  setSession: async (token, user) => {
    await storeToken(token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: async () => {
    await storeToken(null);
    set({ token: null, user: null });
  },
  hydrate: async () => {
    try {
      const token = await loadToken();
      set({ token, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
}));
