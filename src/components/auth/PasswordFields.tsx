import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { space } from '@/theme/tokens';

export const MIN_PASSWORD_LENGTH = 8;

type Props = {
  password: string;
  onChangePassword: (v: string) => void;
  confirm: string;
  onChangeConfirm: (v: string) => void;
  error?: string | null;
  /** Label for the first field — "Password" or "New password". */
  label: string;
};

/**
 * Password + confirmation, with one reveal toggle for both.
 *
 * A single toggle rather than one per field: with both hidden, a typo in the
 * confirmation is invisible and the only feedback is a failed submit — the
 * commonest reason people abandon a signup form.
 */
export function PasswordFields({
  password,
  onChangePassword,
  confirm,
  onChangeConfirm,
  error,
  label,
}: Props) {
  const { t } = useTranslation();
  const [revealed, setRevealed] = useState(false);

  const mismatch = confirm.length > 0 && password !== confirm;

  return (
    <>
      <Input
        ltr
        label={label}
        value={password}
        onChangeText={onChangePassword}
        secureTextEntry={!revealed}
        autoCapitalize="none"
        autoComplete="new-password"
        error={error ?? undefined}
      />
      <View style={{ height: space.sm }} />
      <AppText variant="caption" tone="secondary">
        {t('auth.passwordRule', { count: MIN_PASSWORD_LENGTH })}
      </AppText>

      <View style={{ height: space.lg }} />
      <Input
        ltr
        label={t('auth.confirmPasswordPlaceholder')}
        value={confirm}
        onChangeText={onChangeConfirm}
        secureTextEntry={!revealed}
        autoCapitalize="none"
        autoComplete="new-password"
        error={mismatch ? t('auth.errors.passwordMismatch') : undefined}
      />

      <View style={{ height: space.sm }} />
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: revealed }}
        onPress={() => setRevealed((v) => !v)}
        hitSlop={8}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <AppText variant="caption" tone="brand" weight="bold">
          {revealed ? t('auth.hidePassword') : t('auth.showPassword')}
        </AppText>
      </Pressable>
    </>
  );
}
