import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type ScreenHeaderProps = {
  title: string;
  /** Trailing element (e.g. a step counter). */
  trailing?: ReactNode;
  onBack?: () => void;
};

/** Back-button + title row for pushed screens (headers are disabled globally). */
export function ScreenHeader({ title, trailing, onBack }: ScreenHeaderProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        marginBottom: space.lg,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={onBack ?? (() => router.back())}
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
        {/* glyphs never auto-mirror — pick per direction */}
        <Ionicons
          name={I18nManager.isRTL ? 'arrow-forward' : 'arrow-back'}
          size={22}
          color={colors.textPrimary}
        />
      </Pressable>
      <AppText variant="title" accessibilityRole="header" style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </AppText>
      {trailing}
    </View>
  );
}
