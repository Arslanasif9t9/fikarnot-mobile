import { useEffect, type ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

// A small entrance: content fades up a few pixels on mount. Used to give
// screens a sense of arriving rather than snapping in. `delay` lets a list
// stagger its rows. Motion is deliberately subtle — this is a services app,
// not a game.
export type FadeInProps = {
  children: ReactNode;
  /** Milliseconds to wait before starting — use index*60 to stagger a list. */
  delay?: number;
  /** Pixels to travel upward while fading in (default 10). */
  offset?: number;
  style?: ViewStyle;
};

export function FadeIn({ children, delay = 0, offset = 10, style }: FadeInProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * offset }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
