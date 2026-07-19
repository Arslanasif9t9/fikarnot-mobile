import { View } from 'react-native';
import { type ComponentProps } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type IconTileProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  /** Index into the category tint cycle (see tokens.categoryTints). */
  tintIndex?: number;
  size?: number;
};

/** Rounded tinted icon tile — color-coded so users can scan by color. */
export function IconTile({ icon, tintIndex = 0, size = 44 }: IconTileProps) {
  const { tints } = useTheme();
  const tint = tints[tintIndex % tints.length];

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.md,
        backgroundColor: tint.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={icon} size={Math.round(size * 0.5)} color={tint.fg} />
    </View>
  );
}
