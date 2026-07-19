import { ScrollView, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type ReactNode } from 'react';

import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type ScreenProps = {
  children: ReactNode;
  /** Scrollable content (default). Set false for fixed layouts. */
  scroll?: boolean;
  /** Extra bottom padding for screens with a sticky CTA. */
  bottomInset?: number;
  style?: ViewStyle;
};

/** Screen wrapper: bg canvas, 20px gutters, safe-area aware. */
export function Screen({ children, scroll = true, bottomInset = 0, style }: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const padding = {
    paddingTop: insets.top + space.md,
    paddingHorizontal: space.gutter,
  };

  if (!scroll) {
    return (
      <View style={[{ flex: 1, backgroundColor: colors.bg }, padding, { paddingBottom: bottomInset }, style]}>
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[padding, { paddingBottom: space.xxxl + bottomInset }, style]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}
