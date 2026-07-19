import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/AppText';
import { fontFamilies, radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  /** Force LTR content (email, phone, digits) even in RTL locale. */
  ltr?: boolean;
  multilineArea?: boolean;
};

/** Mitti input: h52, r14, 1.5px border, 2px primary focus — no glow. */
export function Input({ label, error, ltr = false, multilineArea = false, style, ...rest }: InputProps) {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const [focused, setFocused] = useState(false);
  const isUrdu = i18n.language === 'ur';

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={{ gap: 6 }}>
      {label ? <AppText variant="caption">{label}</AppText> : null}
      <TextInput
        accessibilityLabel={label ?? rest.placeholder}
        {...rest}
        multiline={multilineArea || rest.multiline}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={colors.textSecondary}
        style={[
          {
            minHeight: multilineArea ? 112 : 52,
            borderRadius: radius.md,
            borderWidth: focused || error ? 2 : 1.5,
            borderColor,
            backgroundColor: colors.surface,
            paddingHorizontal: space.lg,
            paddingVertical: multilineArea ? space.md : 0,
            fontSize: 16,
            fontFamily: ltr || !isUrdu ? fontFamilies.latin.regular : fontFamilies.urdu.regular,
            color: colors.textPrimary,
            textAlign: ltr ? 'left' : isUrdu ? 'right' : 'left',
            textAlignVertical: multilineArea ? 'top' : 'center',
            ...(isUrdu && !ltr ? { lineHeight: 28 } : {}),
            // Web only: react-native-web renders a real <input>, so Chrome
            // paints its own black focus ring on top of the 2px primary
            // border we already draw. Native ignores this property.
            outlineStyle: 'none',
          } as never,
          style,
        ]}
      />
      {error ? (
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          accessibilityLiveRegion="polite"
        >
          <Ionicons name="warning" size={16} color={colors.danger} />
          <AppText variant="caption" tone="danger" style={{ flexShrink: 1 }}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}
