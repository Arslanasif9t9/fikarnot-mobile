import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { requestPasswordReset } from '@/services/auth';
import { space } from '@/theme/tokens';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Starts "forgot password", and doubles as "choose your first password" for
 * accounts made before password sign-in existed — `reason=noPassword` only
 * changes the wording.
 */
export default function ForgotScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; reason: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const firstTime = params.reason === 'noPassword';

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setError(t('auth.errors.invalidEmail'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await requestPasswordReset(trimmed);
      router.push({
        pathname: '/(auth)/code',
        params: { email: trimmed, mode: 'reset', devCode: res.devCode ?? '' },
      });
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={firstTime ? t('auth.setPasswordTitle') : t('auth.forgotTitle')}
      hint={firstTime ? t('auth.setPasswordHint') : t('auth.forgotHint')}
      footer={
        <Button label={t('auth.sendCode')} onPress={() => void submit()} loading={loading} />
      }
    >
      <Input
        ltr
        label={t('auth.emailPlaceholder')}
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          if (error) setError(null);
        }}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoFocus={!params.email}
        error={error ?? undefined}
        onSubmitEditing={() => void submit()}
        returnKeyType="go"
      />
      <View style={{ height: space.md }} />
      <AppText variant="caption" tone="secondary">
        {t('auth.forgotNote')}
      </AppText>
    </AuthShell>
  );
}
