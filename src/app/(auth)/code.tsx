import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { OtpInput } from '@/components/ui/OtpInput';
import { Screen } from '@/components/ui/Screen';
import { ApiError } from '@/lib/api';
import i18n from '@/lib/i18n';
import { requestCode, verifyCode } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function CodeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; isNewUser: string; devCode: string }>();
  const email = params.email ?? '';
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState(params.devCode || '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const submitted = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const submit = async (value: string) => {
    if (submitted.current || value.length !== 6) return;
    submitted.current = true;
    setError(null);
    setLoading(true);
    try {
      const res = await verifyCode({
        email,
        code: value,
        language: i18n.language === 'en' ? 'en' : 'ur',
      });
      if (res.needsSignup) {
        router.push({ pathname: '/(auth)/signup', params: { email, code: value } });
        return;
      }
      if (res.token) {
        router.dismissAll();
        router.replace('/(tabs)');
        return;
      }
      setError(t('auth.errors.errorGeneric'));
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
      setCode('');
    } finally {
      submitted.current = false;
      setLoading(false);
    }
  };

  const resend = async () => {
    if (cooldown > 0) return;
    setError(null);
    try {
      const res = await requestCode(email);
      if (res.devCode) setDevCode(res.devCode);
      setCooldown(60);
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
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
        <AppText variant="title" accessibilityRole="header">{t('auth.codeTitle')}</AppText>
        <View style={{ height: space.sm }} />
        <AppText variant="body" tone="secondary">
          {t('auth.codeHint', { email })}
        </AppText>

        <View style={{ height: space.xl }} />
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError(null);
            if (v.length === 6) void submit(v);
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
        {loading ? (
          <>
            <View style={{ height: space.md }} />
            <AppText variant="caption" tone="secondary" align="center">
              {t('auth.verifying')}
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

        <View style={{ flex: 1 }} />
        <Button
          variant="ghost"
          label={cooldown > 0 ? `${t('auth.codeResend')} (${cooldown})` : t('auth.codeResend')}
          onPress={() => void resend()}
          disabled={cooldown > 0}
        />
        <View style={{ height: space.xl }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
