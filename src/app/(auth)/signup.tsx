import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { ApiError } from '@/lib/api';
import i18n from '@/lib/i18n';
import { verifyCode } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const PHONE_RE = /^03[0-9]{9}$/;

export default function SignupScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; code: string }>();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const trimmedName = name.trim();
    const digits = phone.replace(/[^0-9]/g, '');
    let bad = false;
    if (trimmedName.length < 2) {
      setNameError(t('auth.errors.invalidName'));
      bad = true;
    }
    if (!PHONE_RE.test(digits)) {
      setPhoneError(t('auth.errors.invalidPhone'));
      bad = true;
    }
    if (bad) return;

    setError(null);
    setLoading(true);
    try {
      const res = await verifyCode({
        email: params.email ?? '',
        code: params.code ?? '',
        name: trimmedName,
        phone: digits,
        language: i18n.language === 'en' ? 'en' : 'ur',
      });
      if (res.token) {
        router.dismissAll();
        router.replace('/(tabs)');
        return;
      }
      setError(t('auth.errors.errorGeneric'));
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      // Code may have expired while filling the form — send them back.
      if (key === 'invalidCode' || key === 'expiredCode' || key === 'tooManyAttempts') {
        setError(t(`auth.errors.${key}`));
      } else if (key === 'phoneInUse' || key === 'invalidPhone') {
        setPhoneError(t(`auth.errors.${key}`));
      } else {
        setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen scroll={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => router.back()}
          hitSlop={8}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={I18nManager.isRTL ? "arrow-forward" : "arrow-back"} size={22} color={colors.textPrimary} />
        </Pressable>

        <View style={{ height: space.section }} />
        <AppText variant="title" accessibilityRole="header">{t('auth.signupTitle')}</AppText>
        <View style={{ height: space.sm }} />
        <AppText variant="body" tone="secondary">
          {t('auth.signupHint')}
        </AppText>

        <View style={{ height: space.xl }} />
        <Input
          label={t('auth.namePlaceholder')}
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (nameError) setNameError(null);
          }}
          autoComplete="name"
          error={nameError ?? undefined}
        />
        <View style={{ height: space.lg }} />
        <Input
          ltr
          label={t('auth.phonePlaceholder')}
          value={phone}
          onChangeText={(v) => {
            setPhone(v.replace(/[^0-9]/g, '').slice(0, 11));
            if (phoneError) setPhoneError(null);
          }}
          keyboardType="number-pad"
          autoComplete="tel"
          placeholder="03XXXXXXXXX"
          error={phoneError ?? undefined}
        />
        {error ? (
          <>
            <View style={{ height: space.md }} />
            <AppText variant="caption" tone="danger">
              {error}
            </AppText>
          </>
        ) : null}

        <View style={{ flex: 1 }} />
        <Button label={t('common.continue')} onPress={() => void submit()} loading={loading} />
        <View style={{ height: space.xl }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
