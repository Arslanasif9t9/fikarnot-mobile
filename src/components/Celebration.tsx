import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/useTheme';

// The order-placed moment. The name of the app is "no worry", so the screen
// should feel like a small exhale — a tick that lands with a soft bounce, a
// ring that opens behind it, and a scatter of colored pieces that drift down.
// Built entirely on reanimated (already a dependency) so it needs no native
// module and cannot fail a build.

const PIECES = 14;
// Fixed pseudo-random spread — Math.random() is fine on-device, but a stable
// layout is easier to reason about and looks deliberately arranged.
const SEED = [
  -120, 90, -60, 140, -150, 40, -30, 110, -95, 70, -140, 20, -75, 130,
];
const COLORS = ['#0E7A46', '#C98A00', '#0B5C55', '#8A4B00', '#4ECB86'];

function Piece({ index, fire }: { index: number; fire: boolean }) {
  const dx = SEED[index % SEED.length];
  const progress = useSharedValue(0);

  useEffect(() => {
    if (fire) {
      progress.value = withDelay(
        index * 18,
        withTiming(1, { duration: 1100, easing: Easing.out(Easing.quad) }),
      );
    }
  }, [fire, index, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: (1 - progress.value) * 0.9,
    transform: [
      { translateX: dx * progress.value },
      { translateY: -40 + progress.value * 260 },
      { rotate: `${progress.value * (dx > 0 ? 360 : -360)}deg` },
      { scale: 0.6 + (1 - progress.value) * 0.6 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: index % 2 ? 8 : 11,
          height: index % 3 ? 11 : 8,
          borderRadius: 2,
          backgroundColor: COLORS[index % COLORS.length],
        },
        style,
      ]}
    />
  );
}

/** One-shot celebration burst. Mount it and it plays; remount (via `key`) to replay. */
export function Celebration() {
  const { colors } = useTheme();
  const tick = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    tick.value = withSequence(
      withTiming(0, { duration: 120 }),
      withSpring(1, { damping: 9, stiffness: 140 }),
    );
    ring.value = withDelay(120, withTiming(1, { duration: 640, easing: Easing.out(Easing.cubic) }));
  }, [tick, ring]);

  const tickStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tick.value }],
    opacity: tick.value,
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: (1 - ring.value) * 0.5,
    transform: [{ scale: 0.5 + ring.value * 1.4 }],
  }));

  return (
    <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: PIECES }, (_, i) => (
        <Piece key={i} index={i} fire />
      ))}
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            width: 96,
            height: 96,
            borderRadius: 48,
            borderWidth: 3,
            borderColor: colors.primary,
          },
          ringStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          },
          tickStyle,
        ]}
      >
        <Ionicons name="checkmark" size={46} color={colors.primary} />
      </Animated.View>
    </View>
  );
}
