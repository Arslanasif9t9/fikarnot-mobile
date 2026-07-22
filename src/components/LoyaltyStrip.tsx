import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useMe } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/**
 * Loyalty stamp on Home. Fills a dot per completed task; every N earns a
 * discount. Hidden until the customer has done at least one task and loyalty is
 * switched on (reward > 0).
 */
export function LoyaltyStrip() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();
  const u = me.data?.user;

  const n = u?.loyaltyEveryN ?? 0;
  const done = u?.completedCount ?? 0;
  const reward = u?.loyaltyReward ?? 0;
  if (!n || done < 1 || reward <= 0) return null;

  const filled = done % n; // dots lit in the current cycle
  const remaining = n - filled;

  return (
    <Card variant="trust">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="subtitle">{t('loyalty.title')}</AppText>
        <AppText variant="caption" tone="secondary" script="latin" tabular>
          {filled}/{n}
        </AppText>
      </View>
      <View style={{ height: space.md }} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {Array.from({ length: n }).map((_, i) => (
          <View
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: i < filled ? colors.primary : colors.disabledBg,
              borderWidth: 1,
              borderColor: i < filled ? colors.primary : colors.border,
            }}
          />
        ))}
      </View>
      <View style={{ height: space.md }} />
      <AppText variant="caption" tone="secondary">
        {t('loyalty.line', { count: remaining, reward })}
      </AppText>
    </Card>
  );
}
