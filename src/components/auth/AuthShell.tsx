import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Props = {
  title: string;
  hint?: string;
  /** Hide the back control on the first screen of the stack. */
  backHidden?: boolean;
  children: ReactNode;
  /** Pinned to the bottom, below a flexible spacer. */
  footer?: ReactNode;
};

/**
 * Shared frame for every auth screen: back control, brand lockup, title and
 * hint, then the form, with the actions pinned to the bottom.
 *
 * Five screens were repeating this 20-line header verbatim; the arrow also
 * has to be chosen by direction (glyphs never auto-mirror under RTL), which
 * is exactly the kind of detail that drifts when it is copy-pasted.
 */
export function AuthShell({ title, hint, backHidden = false, children, footer }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll={false}>
        {backHidden ? (
          <View style={{ height: 44 }} />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            onPress={() => router.back()}
            hitSlop={8}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <Ionicons
              name={I18nManager.isRTL ? 'arrow-forward' : 'arrow-back'}
              size={22}
              color={colors.textPrimary}
            />
          </Pressable>
        )}

        <View style={{ height: space.xl }} />
        <BrandMark size={38} />
        <View style={{ height: space.xl }} />

        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        {hint ? (
          <>
            <View style={{ height: space.sm }} />
            <AppText variant="body" tone="secondary">
              {hint}
            </AppText>
          </>
        ) : null}

        <View style={{ height: space.xl }} />
        {children}

        <View style={{ flex: 1, minHeight: space.xl }} />
        {footer}
        <View style={{ height: space.xl }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
