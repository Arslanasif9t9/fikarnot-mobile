import { Image } from 'expo-image';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const LOGO = require('../../assets/images/logo-mark.png');

type Props = {
  /** Edge length of the logo chip in pt. */
  size?: number;
  /** Hide the wordmark and show the chip alone (tight headers). */
  nameHidden?: boolean;
};

/**
 * The FikarNot lockup: logo chip + wordmark.
 *
 * The logo artwork is white-backed, so it always sits on an explicit white
 * chip with a hairline border — dropped straight onto a surface it would
 * dissolve into it.
 *
 * The wordmark stays Latin in both languages: "FikarNot" is the registered
 * name, not a translatable string.
 */
export function BrandMark({ size = 32, nameHidden = false }: Props) {
  const { colors } = useTheme();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="FikarNot"
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.sm,
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
        }}
      >
        <Image
          source={LOGO}
          style={{ width: '100%', height: '100%' }}
          contentFit="contain"
          // Bundled asset: no network, no placeholder fade needed.
          transition={0}
        />
      </View>
      {nameHidden ? null : (
        <AppText
          variant="subtitle"
          script="latin"
          weight="bold"
          tone="brand"
          style={{ fontSize: size * 0.56, letterSpacing: -0.3 }}
        >
          FikarNot
        </AppText>
      )}
    </View>
  );
}
