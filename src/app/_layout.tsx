import {
  NunitoSans_400Regular,
  NunitoSans_500Medium,
  NunitoSans_600SemiBold,
  NunitoSans_700Bold,
  NunitoSans_800ExtraBold,
} from '@expo-google-fonts/nunito-sans';
import {
  NotoNaskhArabic_400Regular,
  NotoNaskhArabic_500Medium,
  NotoNaskhArabic_600SemiBold,
  NotoNaskhArabic_700Bold,
} from '@expo-google-fonts/noto-naskh-arabic';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider, DarkTheme, DefaultTheme, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { OfflineBanner } from '@/components/OfflineBanner';
import i18n, { DEFAULT_LANGUAGE, initI18n, isRTL, syncNativeRTL } from '@/lib/i18n';
import { addNotificationTapListener, registerForPush } from '@/lib/push';
import { queryClient } from '@/lib/query';
import { palette } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';
import { useSettings } from '@/stores/settings';

SplashScreen.preventAutoHideAsync();

// Eager init with the default language; the persisted choice is applied in an
// effect once settings hydrate (splash stays up until then, so no flash).
initI18n(DEFAULT_LANGUAGE);

/** One boot-time RTL sync per JS session — prevents reload loops. */
let rtlSyncAttempted = false;

function navigationTheme(name: 'light' | 'dark') {
  const c = palette[name];
  const base = name === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.bg,
      card: c.surface,
      text: c.textPrimary,
      border: c.border,
      notification: c.danger,
    },
  };
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    NunitoSans_400Regular,
    NunitoSans_500Medium,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
    NunitoSans_800ExtraBold,
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_500Medium,
    NotoNaskhArabic_600SemiBold,
    NotoNaskhArabic_700Bold,
  });
  const settingsHydrated = useSettings((s) => s.hydrated);
  const language = useSettings((s) => s.language);
  const authHydrated = useAuth((s) => s.hydrated);

  useEffect(() => {
    void useAuth.getState().hydrate();
  }, []);

  useEffect(() => {
    if (settingsHydrated) {
      if (i18n.language !== language) void i18n.changeLanguage(language);
      if (!rtlSyncAttempted) {
        rtlSyncAttempted = true;
        void syncNativeRTL(isRTL(language));
      }
    }
  }, [settingsHydrated, language]);

  // A font-load failure falls back to system fonts rather than blocking the
  // splash gate forever.
  const ready = (fontsLoaded || !!fontError) && settingsHydrated && authHydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemedApp />
    </QueryClientProvider>
  );
}

function ThemedApp() {
  const { name, isDark } = useTheme();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const onboarded = useSettings((s) => s.onboarded);

  // First launch → show the welcome once. The root gate above only renders this
  // after settings hydrate, so `onboarded` is already the persisted value.
  useEffect(() => {
    if (!onboarded) router.replace('/onboarding');
  }, [onboarded, router]);

  // Register the phone for order-status pushes once signed in (no-op until the
  // project has FCM credentials — see src/lib/push.ts).
  useEffect(() => {
    if (token) void registerForPush();
  }, [token]);

  // Tapping a push opens the order it refers to, or the in-app link a
  // marketing broadcast carries.
  useEffect(() => {
    return addNotificationTapListener(({ orderId, link }) => {
      if (orderId) {
        router.push({ pathname: '/order/[id]', params: { id: orderId } });
      } else if (link && link.startsWith('/')) {
        router.push(link as never);
      }
    });
  }, [router]);

  // Cold start with a stored token → load the profile. A dead token gets
  // logged out by the api client's 401 handling.
  useEffect(() => {
    if (token && !user) {
      void import('@/services/auth').then(({ fetchMe }) =>
        fetchMe()
          .then((res) =>
            useAuth.getState().setUser({
              id: res.user.id,
              name: res.user.name,
              email: res.user.email,
              phone: res.user.phone,
              role: res.user.roleKeys?.[0] ?? 'customer',
            }),
          )
          .catch(() => {}),
      );
    }
  }, [token, user]);

  return (
    <ThemeProvider value={navigationTheme(name)}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}
