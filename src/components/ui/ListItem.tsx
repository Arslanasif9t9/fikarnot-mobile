import { I18nManager, Pressable, View } from 'react-native';
import { type ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/AppText';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type ListItemProps = {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  /** Trailing element (StatusChip, amount…). Defaults to a mirrored chevron when pressable. */
  trailing?: ReactNode;
  onPress?: () => void;
  /** Unread emphasis: 6px primary dot + bold title — never tinted rows. */
  unread?: boolean;
  divider?: boolean;
};

/** Mitti list row: minH 64, leading 44px tile, divider inset to text start. */
export function ListItem({ title, subtitle, leading, trailing, onPress, unread = false, divider = true }: ListItemProps) {
  const { colors } = useTheme();

  const content = (pressed: boolean) => (
    <View style={{ backgroundColor: pressed ? colors.surfaceAlt : 'transparent' }}>
      <View
        style={{
          minHeight: 64,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          paddingVertical: space.md,
        }}
      >
        {leading ? <View>{leading}</View> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {unread ? (
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
            ) : null}
            <AppText
              variant="body"
              weight={unread ? 'bold' : 'semiBold'}
              style={{ fontSize: 16 }}
              numberOfLines={1}
            >
              {title}
            </AppText>
          </View>
          {subtitle ? (
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {trailing ??
          (onPress ? (
            // Icon glyphs don't auto-mirror with I18nManager — pick per direction.
            <Ionicons
              name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'}
              size={20}
              color={colors.textSecondary}
            />
          ) : null)}
      </View>
      {divider ? (
        <View
          style={{
            height: 1,
            backgroundColor: colors.border,
            marginStart: leading ? 44 + space.md : 0,
          }}
        />
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress}>
        {({ pressed }) => content(pressed)}
      </Pressable>
    );
  }
  return content(false);
}
