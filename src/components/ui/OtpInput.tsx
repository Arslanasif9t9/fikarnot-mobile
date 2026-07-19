import { useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { fontFamilies, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type OtpInputProps = {
  length?: number;
  value: string;
  onChange: (code: string) => void;
  error?: boolean;
};

/**
 * Mitti OTP: 6 boxes 44×52, r14, forced LTR fill, Latin digits 22 w700,
 * active box 2px primary border. One hidden input drives all boxes so the
 * system keyboard + paste both work.
 */
export function OtpInput({ length = 6, value, onChange, error = false }: OtpInputProps) {
  const { colors } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);

  const digits = value.slice(0, length).split('');
  const activeIndex = Math.min(digits.length, length - 1);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessibilityRole="button"
      accessibilityLabel="code"
      // OTP is always digits — force LTR regardless of locale direction.
      style={{ direction: 'ltr' }}
    >
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
        {Array.from({ length }, (_, i) => {
          const isActive = focused && i === activeIndex && digits.length < length;
          const filled = i < digits.length;
          return (
            <View
              key={i}
              style={{
                width: 44,
                height: 52,
                borderRadius: radius.md,
                borderWidth: isActive || error ? 2 : 1.5,
                borderColor: error ? colors.danger : isActive ? colors.primary : colors.border,
                backgroundColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText
                script="latin"
                style={{ fontFamily: fontFamilies.latin.bold, fontSize: 22, lineHeight: 28 }}
              >
                {filled ? digits[i] : ''}
              </AppText>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^0-9]/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={length}
        style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }}
      />
    </Pressable>
  );
}
