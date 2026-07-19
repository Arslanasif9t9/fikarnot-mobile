import Ionicons from '@expo/vector-icons/Ionicons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type VoicePlayerProps = {
  /** Full URL + auth headers for the private file endpoint. */
  source: { uri: string; headers?: Record<string, string> };
};

/** Play/pause bar for an order's voice note. */
export function VoicePlayer({ source }: VoicePlayerProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);

  const toggle = () => {
    if (status.playing) {
      player.pause();
    } else {
      if (status.didJustFinish || status.currentTime >= status.duration) {
        void player.seekTo(0);
      }
      player.play();
    }
  };

  const progress = status.duration > 0 ? status.currentTime / status.duration : 0;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.md,
        padding: space.md,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('orders.voiceNote')}
        onPress={toggle}
        hitSlop={8}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={status.playing ? 'pause' : 'play'} size={20} color={colors.onPrimary} />
      </Pressable>
      <View style={{ flex: 1, gap: 6 }}>
        <AppText variant="caption" tone="secondary">
          {t('orders.voiceNote')}
        </AppText>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.border, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round(progress * 100)}%`, height: 4, backgroundColor: colors.primary }} />
        </View>
      </View>
    </View>
  );
}
