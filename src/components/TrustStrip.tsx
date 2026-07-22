import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useAppInfo } from '@/services/appInfo';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/**
 * Social-proof / trust strip on Home. Shows a rounded "tasks done" count once
 * there are enough to be convincing, plus the two standing trust cues (verified
 * staff, a receipt for every rupee). Trust is the product in a small city.
 */
export function TrustStrip() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const info = useAppInfo();

  const count = info.data?.completedCount ?? 0;
  // Round down to a clean number; hide it entirely while still small so it
  // never reads as "3+ tasks".
  const rounded = count >= 20 ? Math.floor(count / 10) * 10 : 0;

  const Row = ({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText variant="caption" style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );

  return (
    <Card variant="trust">
      <View style={{ gap: space.sm }}>
        {rounded > 0 ? (
          <Row icon="checkmark-done-circle" text={t('trust.completed', { count: rounded })} />
        ) : null}
        <Row icon="shield-checkmark" text={t('trust.verified')} />
        <Row icon="receipt-outline" text={t('trust.receipts')} />
      </View>
    </Card>
  );
}
