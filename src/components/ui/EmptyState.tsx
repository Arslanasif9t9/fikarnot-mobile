import Ionicons from '@expo/vector-icons/Ionicons';
import { type ComponentProps } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle?: string;
  /** Optional action (retry / login / add). */
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'default' | 'danger';
};

/** Centered icon + message + optional action — used for empty and error states. */
export function EmptyState({ icon, title, subtitle, actionLabel, onAction, tone = 'default' }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingVertical: 80 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: tone === 'danger' ? colors.danger + '1A' : colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={32} color={tone === 'danger' ? colors.danger : colors.textSecondary} />
      </View>
      <AppText variant="subtitle">{title}</AppText>
      {subtitle ? (
        <AppText variant="caption" tone="secondary" align="center" style={{ maxWidth: 280 }}>
          {subtitle}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{ marginTop: space.sm }}>
          <Button variant="secondary" fullWidth={false} label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
