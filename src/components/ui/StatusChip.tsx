import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius, type StatusChipKind } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Maps backend order statuses to the five visual chip kinds. */
export function chipKindForStatus(status: string): StatusChipKind {
  switch (status) {
    case 'submitted':
      return 'pending';
    case 'awaiting_approval':
      return 'quote';
    case 'cancelled':
    case 'on_hold':
      return 'cancelled';
    case 'completed':
    case 'delivered':
    case 'paid':
    case 'closed':
      return 'completed';
    default:
      return 'inProgress'; // confirmed, assigned, en_route, in_progress, …
  }
}

export type StatusChipProps = {
  kind: StatusChipKind;
  label: string;
  dot?: boolean;
};

/** Pill chip, h28 — tinted bg with dark text, never white on saturated fill. */
export function StatusChip({ kind, label, dot = true }: StatusChipProps) {
  const { chips } = useTheme();
  const { fg, bg } = chips[kind];

  return (
    <View
      style={{
        height: 28,
        borderRadius: radius.pill,
        backgroundColor: bg,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
      }}
    >
      {dot ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: fg }} /> : null}
      {/* keep the variant's per-script lineHeight — Naskh needs its 24 */}
      <AppText variant="caption" style={{ color: fg }}>
        {label}
      </AppText>
    </View>
  );
}
