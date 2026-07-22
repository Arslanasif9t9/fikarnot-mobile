import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { MIN_PASSWORD_LENGTH, PasswordFields } from '@/components/auth/PasswordFields';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ApiError } from '@/lib/api';
import i18n from '@/lib/i18n';
import { verifyCode } from '@/services/auth';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const PHONE_RE = /^03[0-9]{9}$/;

/**
 * Last step of signup: name, phone and the account's password, submitted
 * together with the code from the previous screen. One call creates the
 * account, sets the password and returns a session.
 */
export default function SignupScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string; code: string }>();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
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
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(t('auth.errors.passwordTooShort'));
      bad = true;
    } else if (password !== confirm) {
      setPasswordError(t('auth.errors.passwordMismatch'));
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
        password,
        referralCode: referralCode.trim() || undefined,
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
      if (key === 'phoneInUse' || key === 'invalidPhone') {
        setPhoneError(t(`auth.errors.${key}`));
      } else if (key === 'weakPassword' || key === 'passwordTooShort') {
        setPasswordError(t('auth.errors.passwordTooShort'));
      } else {
        // The code can expire while this form is being filled in.
        setError(t(`auth.errors.${key}`, t('auth.errors.errorGeneric')));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title={t('auth.signupTitle')}
      hint={t('auth.signupHint')}
      footer={
        <Button label={t('auth.createAccount')} onPress={() => void submit()} loading={loading} />
      }
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          backgroundColor: colors.primarySoft,
          borderRadius: radius.md,
          paddingVertical: space.sm,
          paddingHorizontal: space.md,
          marginBottom: space.lg,
        }}
      >
        <Ionicons name="gift" size={18} color={colors.primary} />
        <AppText variant="caption" weight="bold" style={{ flex: 1, color: colors.primary }}>
          {t('auth.signupReward')}
        </AppText>
      </View>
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
      <View style={{ height: space.lg }} />
      <PasswordFields
        label={t('auth.passwordPlaceholder')}
        password={password}
        onChangePassword={(v) => {
          setPassword(v);
          if (passwordError) setPasswordError(null);
        }}
        confirm={confirm}
        onChangeConfirm={setConfirm}
        error={passwordError}
      />

      <View style={{ height: space.lg }} />
      <Input
        ltr
        label={t('referral.signupLabel')}
        value={referralCode}
        onChangeText={(v) => setReferralCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12))}
        autoCapitalize="characters"
        placeholder={t('referral.signupPlaceholder')}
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
