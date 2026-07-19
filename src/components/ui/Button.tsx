import { ActivityIndicator, Pressable, View, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { radius, touchTarget } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type Size = 'default' | 'small';

export type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  /** Leading icon — mirrors automatically in RTL because of flexDirection. */
  icon?: ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
};

/**
 * Mitti pill button. DESIGN_SPEC rules: exactly ONE primary button per
 * screen, always the bottom-most action; h52 (small h40); instant pressed
 * feedback + light haptic.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'default',
  disabled = false,
  loading = false,
  icon,
  fullWidth = true,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const isUrdu = i18n.language === 'ur';
  const height = size === 'small' ? 40 : variant === 'ghost' ? 48 : 52;

  const bg = (pressed: boolean): string => {
    if (disabled) return variant === 'ghost' ? 'transparent' : colors.disabledBg;
    switch (variant) {
      case 'primary':
        return pressed ? colors.primaryPressed : colors.primary;
      case 'secondary':
        return pressed ? colors.surfaceAlt : colors.primarySoft;
      case 'destructive':
        return pressed ? colors.danger + 'D9' : colors.danger;
      case 'ghost':
        return pressed ? colors.surfaceAlt : 'transparent';
    }
  };

  const labelTone =
    disabled
      ? undefined
      : variant === 'primary'
        ? ('onPrimary' as const)
        : variant === 'ghost'
          ? ('brand' as const)
          : undefined;

  const labelColor = disabled
    ? colors.disabledText
    : variant === 'secondary'
      ? colors.onPrimarySoft
      : variant === 'destructive'
        ? colors.onDanger
        : undefined;

  const spinnerColor =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'destructive'
        ? colors.onDanger
        : colors.primary;

  const handlePress = () => {
    if (disabled || loading) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={handlePress}
      hitSlop={Math.max(0, (touchTarget - height) / 2)}
      style={({ pressed }) => [
        {
          height,
          borderRadius: radius.pill,
          backgroundColor: bg(pressed),
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: size === 'small' ? 16 : 24,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <>
          {icon ? <View>{icon}</View> : null}
          <AppText
            variant={size === 'small' ? 'caption' : 'subtitle'}
            // Spec: label Latin 16 w700 / Urdu 17 w700 — an explicit exception
            // to the "Urdu drops a weight step" rule.
            weight="bold"
            tone={labelTone}
            style={[
              size === 'small' ? undefined : { fontSize: isUrdu ? 17 : 16 },
              labelColor ? { color: labelColor } : undefined,
            ]}
          >
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}
