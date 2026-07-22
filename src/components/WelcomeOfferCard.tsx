import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { I18nManager, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useMe } from '@/services/auth';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/**
 * The big "you have a discount — use it" hero on Home. This is the whole point
 * of the welcome/referral/promo offers: a new customer must SEE their Rs X off
 * the moment they open the app. Renders only when the customer actually holds
 * credit, and taps straight into placing a task.
 */
export function WelcomeOfferCard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const me = useMe();

  const amount = me.data?.user.availableCredit ?? 0;
  if (amount <= 0) return null;

  return (
    <>
    <Card variant="hero" onPress={() => router.push('/new-order')}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="gift" size={26} color={colors.onPrimary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle">{t('home.creditOfferTitle', { amount })}</AppText>
          <AppText variant="caption" tone="secondary">
            {t('home.creditOfferBody')}
          </AppText>
        </View>
        <Ionicons
          name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'}
          size={20}
          color={colors.primary}
        />
      </View>
    </Card>
    <View style={{ height: space.section }} />
    </>
  );
}
