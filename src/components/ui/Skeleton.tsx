import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type SkeletonProps = {
  width?: number | `${number}%`;
  height?: number;
  round?: boolean;
};

/** Soft pulsing placeholder — cached-first UIs still need one for cold loads. */
export function Skeleton({ width = '100%', height = 16, round = false }: SkeletonProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: round ? height / 2 : radius.sm,
          backgroundColor: colors.surfaceAlt,
        },
        style,
      ]}
    />
  );
}
