import { Pressable, View, type ViewProps, type ViewStyle } from 'react-native';
import { type ReactNode } from 'react';

import { radius, shadows, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type CardProps = ViewProps & {
  /**
   * hero: lift shadow + 3px primary rule on the leading edge (live work).
   * trust: surfaceAlt, no shadow (the free-estimate promise strip).
   */
  variant?: 'default' | 'hero' | 'trust';
  onPress?: () => void;
  children: ReactNode;
};

/** Mitti card: surface, r20, p16, border-plus-whisper. Never nest cards. */
export function Card({ variant = 'default', onPress, style, children, ...rest }: CardProps) {
  const { colors, isDark } = useTheme();

  const base: ViewStyle = {
    backgroundColor: variant === 'trust' ? colors.surfaceAlt : colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    // Dark theme is flat — elevation comes from surface lightness steps.
    ...(isDark || variant === 'trust' ? {} : variant === 'hero' ? shadows.lift : shadows.card),
    ...(variant === 'hero'
      ? { borderStartWidth: 3, borderStartColor: colors.primary }
      : {}),
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [base, pressed && { backgroundColor: colors.surfaceAlt }, style as ViewStyle]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[base, style]} {...rest}>
      {children}
    </View>
  );
}
