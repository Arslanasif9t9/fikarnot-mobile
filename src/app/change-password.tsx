import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { MIN_PASSWORD_LENGTH, PasswordFields } from '@/components/auth/PasswordFields';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ApiError } from '@/lib/api';
import { changePassword } from '@/services/auth';
import { space } from '@/theme/tokens';

export default function ChangePasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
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
      await changePassword(current, password);
      setDone(true);
      // Long enough to read the confirmation, short enough not to feel stuck.
      setTimeout(() => router.back(), 1200);
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      if (key === 'invalidCredentials') {
        setCurrentError(t('settings.wrongCurrentPassword'));
      } else if (key === 'weakPassword') {
        setPasswordError(t('auth.errors.passwordTooShort'));
      } else {
        setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen>
        <ScreenHeader title={t('settings.changePassword')} />

        <Input
          ltr
          label={t('settings.currentPassword')}
          value={current}
          onChangeText={(v) => {
            setCurrent(v);
            if (currentError) setCurrentError(null);
          }}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          error={currentError ?? undefined}
        />
        <View style={{ height: space.sm }} />
        <AppText variant="caption" tone="secondary">
          {t('settings.currentPasswordHint')}
        </AppText>

        <View style={{ height: space.lg }} />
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
        {done ? (
          <>
            <View style={{ height: space.md }} />
            <AppText variant="caption" tone="success" weight="bold">
              {t('settings.passwordChanged')}
            </AppText>
          </>
        ) : null}

        <View style={{ height: space.section }} />
        <Button
          label={t('settings.savePassword')}
          onPress={() => void submit()}
          loading={loading}
          disabled={done}
        />
        <View style={{ height: space.xl }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
