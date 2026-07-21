import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import { requestCode } from '@/services/auth';
import { space } from '@/theme/tokens';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Step 1 of creating an account: the address that will receive the code. */
export default function SignupEmailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setError(t('auth.errors.invalidEmail'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await requestCode(trimmed);
      // An address that already has an account should sign in, not sign up —
      // and the login screen tells them why (`notice: exists`) so the jump
      // doesn't feel like a random redirect.
      if (!res.isNewUser) {
        router.replace({
          pathname: '/(auth)/email',
          params: { email: trimmed, notice: 'exists' },
        });
        return;
      }
      router.push({
        pathname: '/(auth)/code',
        params: { email: trimmed, mode: 'signup', devCode: res.devCode ?? '' },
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
      title={t('auth.signupEmailTitle')}
      hint={t('auth.signupEmailHint')}
      footer={
        <Button label={t('common.continue')} onPress={() => void submit()} loading={loading} />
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
        autoFocus
        error={error ?? undefined}
        onSubmitEditing={() => void submit()}
        returnKeyType="go"
      />
      <View style={{ height: space.md }} />
      <AppText variant="caption" tone="secondary">
        {t('auth.signupEmailNote')}
      </AppText>
    </AuthShell>
  );
}
