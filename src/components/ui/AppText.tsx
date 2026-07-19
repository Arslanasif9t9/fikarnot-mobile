import { Text, type TextProps, type TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { fontFamilies, typeScale, type TypeVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Tone = 'primary' | 'secondary' | 'brand' | 'onPrimary' | 'danger' | 'success' | 'accent';
type Weight = 'regular' | 'medium' | 'semiBold' | 'bold';

export type AppTextProps = TextProps & {
  variant?: TypeVariant;
  tone?: Tone;
  /**
   * Script override. Defaults to the active app language — per DESIGN_SPEC,
   * Urdu and Latin never share size/weight/line-height tokens.
   * Use script="latin" for numerals-only text (PKR amounts, phone, OTP).
   */
  script?: 'latin' | 'urdu';
  /**
   * Weight override — swaps the font FAMILY (each weight is its own loaded
   * face). Never use style={{fontWeight}}: with per-weight files it renders
   * no bold on iOS and fake-bold on Android.
   */
  weight?: Weight;
  /** Tabular lining digits for money/columns. */
  tabular?: boolean;
  align?: TextStyle['textAlign'];
};

export function AppText({
  variant = 'body',
  tone = 'primary',
  script,
  weight,
  tabular = false,
  align,
  style,
  ...rest
}: AppTextProps) {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const activeScript = script ?? (i18n.language === 'ur' ? 'urdu' : 'latin');
  const base = typeScale[variant][activeScript];
  // Urdu has no extraBold face — bold is its ceiling.
  const weightFamily = weight
    ? activeScript === 'urdu'
      ? fontFamilies.urdu[weight]
      : fontFamilies.latin[weight]
    : undefined;

  const color =
    tone === 'secondary'
      ? colors.textSecondary
      : tone === 'brand'
        ? colors.primary
        : tone === 'onPrimary'
          ? colors.onPrimary
          : tone === 'danger'
            ? colors.danger
            : tone === 'success'
              ? colors.success
              : tone === 'accent'
                ? colors.accent
                : colors.textPrimary;

  return (
    <Text
      {...rest}
      style={[
        base,
        { color },
        weightFamily !== undefined && { fontFamily: weightFamily },
        tabular && { fontVariant: ['tabular-nums', 'lining-nums'] },
        align !== undefined && { textAlign: align },
        style,
      ]}
    />
  );
}
