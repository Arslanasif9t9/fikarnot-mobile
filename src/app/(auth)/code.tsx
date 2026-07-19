import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { ApiError } from '@/lib/api';
import { requestCode, requestPasswordReset } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/**
 * Collects the 6-digit code for both flows that still need one.
 *
 * The code is NOT verified here — it is carried to the next screen and
 * checked together with the rest of that step's data, because both endpoints
 * consume the code and set up the account in a single call. Verifying twice
 * would burn the code on the first attempt.
 */
export default function CodeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; mode: string; devCode: string }>();
  const email = params.email ?? '';
  const mode = params.mode === 'reset' ? 'reset' : 'signup';

  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState(params.devCode || '');
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(60);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const advance = (value: string) => {
    if (value.length !== 6) return;
    router.push(
      mode === 'reset'
        ? { pathname: '/(auth)/reset', params: { email, code: value } }
        : { pathname: '/(auth)/signup', params: { email, code: value } },
    );
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setError(null);
    try {
      const res =
        mode === 'reset' ? await requestPasswordReset(email) : await requestCode(email);
      if (res.devCode) setDevCode(res.devCode);
      setCooldown(60);
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
    }
  };

  return (
    <AuthShell
      title={t('auth.codeTitle')}
      hint={t('auth.codeHint', { email })}
      footer={
        <Button
          variant="ghost"
          label={cooldown > 0 ? `${t('auth.codeResend')} (${cooldown})` : t('auth.codeResend')}
          onPress={() => void resend()}
          disabled={cooldown > 0}
        />
      }
    >
      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v);
          if (error) setError(null);
          advance(v);
        }}
        error={!!error}
      />
      {error ? (
        <>
          <View style={{ height: space.md }} />
          <AppText variant="caption" tone="danger" align="center">
            {error}
          </AppText>
        </>
      ) : null}

      {devCode ? (
        <>
          <View style={{ height: space.lg }} />
          <View
            style={{
              alignSelf: 'center',
              backgroundColor: colors.surfaceAlt,
              borderRadius: 999,
              paddingHorizontal: 16,
              paddingVertical: 6,
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <AppText variant="caption" tone="secondary">
              {t('auth.devCodeHint')}
            </AppText>
            <AppText variant="caption" script="latin" tabular>
              {devCode}
            </AppText>
          </View>
        </>
      ) : null}
    </AuthShell>
  );
}
