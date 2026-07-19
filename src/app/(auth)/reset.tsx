import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { MIN_PASSWORD_LENGTH, PasswordFields } from '@/components/auth/PasswordFields';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ApiError } from '@/lib/api';
import { resetPassword } from '@/services/auth';
import { space } from '@/theme/tokens';

/** Last step of "forgot password": choose the new one. Succeeding signs the
 *  user straight in — they have just proved both the address and the
 *  password, so a trip back to the login screen would be friction. */
export default function ResetScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; code: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(t('auth.errors.passwordTooShort'));
      return;
    }
    if (password !== confirm) {
      setPasswordError(t('auth.errors.passwordMismatch'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await resetPassword({
        email: params.email ?? '',
        code: params.code ?? '',
        password,
      });
      router.dismissAll();
      router.replace('/(tabs)');
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      if (key === 'weakPassword') {
        setPasswordError(t('auth.errors.passwordTooShort'));
      } else {
        setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.resetTitle')}
      hint={t('auth.resetHint')}
      footer={
        <Button label={t('auth.resetAction')} onPress={() => void submit()} loading={loading} />
      }
    >
      <PasswordFields
        label={t('auth.newPasswordPlaceholder')}
        password={password}
        onChangePassword={(v) => {
          setPassword(v);
          if (passwordError) setPasswordError(null);
        }}
        confirm={confirm}
        onChangeConfirm={setConfirm}
        error={passwordError}
      />
      {error ? (
        <>
          <View style={{ height: space.md }} />
          <AppText variant="caption" tone="danger">
            {error}
          </AppText>
        </>
      ) : null}
    </AuthShell>
  );
}
