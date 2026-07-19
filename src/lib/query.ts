import NetInfo from '@react-native-community/netinfo';
import { AppState, Platform } from 'react-native';
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query';

// On native, TanStack's online/focus managers are inert unless wired up —
// without this, refetchOnReconnect/refetchOnWindowFocus never fire.
if (Platform.OS !== 'web') {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      setOnline(!!state.isConnected);
    }),
  );
  AppState.addEventListener('change', (status) => {
    focusManager.setFocused(status === 'active');
  });
}

/**
 * Cached-first philosophy: show cached data instantly, refresh in background.
 * Individual queries override staleTime where freshness matters (order detail).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 24 * 60 * 60 * 1000,
      retry: 2,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});
