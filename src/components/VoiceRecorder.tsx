import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type VoiceRecorderProps = {
  value: string | null;
  onChange: (uri: string | null) => void;
};

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Record → hold a single voice note (order intake). One recording at a time. */
export function VoiceRecorder({ value, onChange }: VoiceRecorderProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const state = useAudioRecorderState(recorder);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setDenied(true);
        return;
      }
      setDenied(false);
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } catch {
      setDenied(true);
    } finally {
      setBusy(false);
    }
  };

  const stop = async () => {
    setBusy(true);
    try {
      await recorder.stop();
      onChange(recorder.uri ?? null);
      // Restore playback routing — leaving PlayAndRecord makes later playback
      // (the order-detail VoicePlayer) route to the iOS earpiece at low volume.
      await setAudioModeAsync({ allowsRecording: false });
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  // Recorded note held — show a "ready" pill with a remove button.
  if (value && !state.isRecording) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          backgroundColor: colors.primarySoft,
          borderRadius: radius.md,
          paddingHorizontal: space.lg,
          height: 52,
        }}
      >
        <Ionicons name="mic" size={20} color={colors.primary} />
        <AppText variant="body" style={{ flex: 1, color: colors.onPrimarySoft }}>
          {t('newOrder.voiceReady')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('newOrder.deleteVoice')}
          onPress={() => onChange(null)}
          hitSlop={12}
        >
          <Ionicons name="trash-outline" size={20} color={colors.danger} />
        </Pressable>
      </View>
    );
  }

  const recording = state.isRecording;

  return (
    <View style={{ gap: 6 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={recording ? t('newOrder.stopRecording') : t('newOrder.recordVoice')}
        disabled={busy}
        onPress={() => (recording ? void stop() : void start())}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.sm,
          height: 52,
          borderRadius: radius.md,
          borderWidth: 1.5,
          borderColor: recording ? colors.danger : colors.border,
          backgroundColor: recording ? colors.danger + '14' : colors.surface,
        }}
      >
        {busy ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <Ionicons
              name={recording ? 'stop-circle' : 'mic-outline'}
              size={22}
              color={recording ? colors.danger : colors.primary}
            />
            <AppText variant="body" style={{ color: recording ? colors.danger : colors.textPrimary }}>
              {recording ? `${t('newOrder.recording')} ${fmt(state.durationMillis)}` : t('newOrder.recordVoice')}
            </AppText>
          </>
        )}
      </Pressable>
      {denied ? (
        <AppText variant="caption" tone="danger">
          {t('newOrder.recordVoice')} — {t('common.error')}
        </AppText>
      ) : null}
    </View>
  );
}
