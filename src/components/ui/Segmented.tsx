import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Pill segmented control (urgency picker). Selected = primarySoft fill. */
export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 6,
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.pill,
        padding: 4,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: radius.pill,
              backgroundColor: active ? colors.primary : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText
              variant="caption"
              weight={active ? 'bold' : 'medium'}
              style={{ color: active ? colors.onPrimary : colors.textSecondary }}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
