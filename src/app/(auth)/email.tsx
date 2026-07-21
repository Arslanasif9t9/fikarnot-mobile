import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { loginWithPassword } from '@/services/auth';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The everyday sign-in: email + password.
 *
 * Codes now appear in exactly two places — creating an account and recovering
 * a forgotten password — so the common path is one screen with no waiting on
 * an inbox.
 */
export default function LoginScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  // Arriving from the signup screen with an address that already has an
  // account: pre-fill it and explain why we sent them here.
  const params = useLocalSearchParams<{ email?: string; notice?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [showExists, setShowExists] = useState(params.notice === 'exists');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setEmailError(t('auth.errors.invalidEmail'));
      return;
    }
    if (!password) {
      setError(t('auth.errors.invalidCredentials'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginWithPassword(trimmed, password);
      router.dismissAll();
      router.replace('/(tabs)');
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      // An account created before passwords existed has none yet. The reset
      // flow IS "choose a password", so send them straight into it.
      if (key === 'noPassword') {
        router.push({
          pathname: '/(auth)/forgot',
          params: { email: trimmed, reason: 'noPassword' },
        });
        return;
      }
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.loginTitle')}
      hint={t('auth.loginHint')}
      footer={
        <>
          <Button label={t('auth.loginAction')} onPress={() => void submit()} loading={loading} />
          <View style={{ height: space.lg }} />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(auth)/signup-email')}
            hitSlop={8}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <AppText variant="body" align="center">
              {t('auth.noAccount')}{' '}
              <AppText variant="body" tone="brand" weight="bold">
                {t('auth.createAccount')}
              </AppText>
            </AppText>
          </Pressable>
        </>
      }
    >
      {showExists ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.sm,
            backgroundColor: colors.primarySoft,
            borderRadius: radius.md,
            paddingVertical: space.md,
            paddingHorizontal: space.lg,
            marginBottom: space.lg,
          }}
        >
          <AppText variant="caption" style={{ flex: 1, color: colors.onPrimarySoft }}>
            {t('auth.alreadyExists')}
          </AppText>
        </View>
      ) : null}
      <Input
        ltr
        label={t('auth.emailPlaceholder')}
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (emailError) setEmailError(null);
          if (error) setError(null);
          if (showExists) setShowExists(false);
        }}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={emailError ?? undefined}
      />
      <View style={{ height: space.lg }} />
      <Input
        ltr
        label={t('auth.passwordPlaceholder')}
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (error) setError(null);
        }}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        onSubmitEditing={() => void submit()}
        returnKeyType="go"
      />

      <View style={{ height: space.sm }} />
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: '/(auth)/forgot',
            params: { email: email.trim().toLowerCase() },
          })
        }
        hitSlop={8}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <AppText variant="caption" tone="brand" weight="bold">
          {t('auth.forgotPassword')}
        </AppText>
      </Pressable>

      {error ? (
        <>
          <View style={{ height: space.sm }} />
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        </>
      ) : null}
    </AuthShell>
  );
}
