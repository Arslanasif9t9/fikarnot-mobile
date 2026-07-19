import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { ApiError } from '@/lib/api';
import { requestCode } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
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
      router.push({
        pathname: '/(auth)/code',
        params: {
          email: trimmed,
          isNewUser: res.isNewUser ? '1' : '0',
          devCode: res.devCode ?? '',
        },
      });
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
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
          {/* glyphs never auto-mirror — mirrored manually */}
          <Ionicons name={I18nManager.isRTL ? "arrow-forward" : "arrow-back"} size={22} color={colors.textPrimary} />
        </Pressable>

        <View style={{ height: space.section }} />
        <BrandMark size={40} />
        <View style={{ height: space.xl }} />
        <AppText variant="title" accessibilityRole="header">{t('auth.emailTitle')}</AppText>
        <View style={{ height: space.sm }} />
        <AppText variant="body" tone="secondary">
          {t('auth.emailHint')}
        </AppText>

        <View style={{ height: space.xl }} />
        <Input
          ltr
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            if (error) setError(null);
          }}
          placeholder={t('auth.emailPlaceholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          autoFocus
          error={error ?? undefined}
          onSubmitEditing={submit}
          returnKeyType="go"
        />

        <View style={{ flex: 1 }} />
        <Button label={t('common.continue')} onPress={submit} loading={loading} />
        <View style={{ height: space.xl }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
