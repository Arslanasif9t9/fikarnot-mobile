import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { APP_SHARE_URL, shareText } from '@/lib/share';
import { useMe } from '@/services/auth';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/**
 * "Invite a friend" — the referral card on Home. Shows the user's code, the
 * reward, any discount they already hold, and a WhatsApp share button. Renders
 * nothing until we know the code (signed out, or /me not loaded yet).
 */
export function InviteCard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();

  const code = me.data?.user.referralCode;
  if (!code) return null;

  const reward = me.data?.user.referralReward ?? 100;
  const credit = me.data?.user.availableCredit ?? 0;

  const onShare = () => {
    void shareText(t('referral.shareMessage', { code, amount: reward, url: APP_SHARE_URL }));
  };

  return (
    <Card>
      {credit > 0 ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginBottom: space.md,
          }}
        >
          <Ionicons name="pricetag" size={15} color={colors.primary} />
          <AppText variant="caption" weight="bold" style={{ flex: 1, color: colors.primary }}>
            {t('referral.creditLine', { amount: credit })}
          </AppText>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="gift" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle">{t('referral.title', { amount: reward })}</AppText>
          <AppText variant="caption" tone="secondary">
            {t('referral.body', { amount: reward })}
          </AppText>
        </View>
      </View>

      <View style={{ height: space.md }} />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          backgroundColor: colors.primarySoft,
          paddingVertical: space.sm,
          paddingHorizontal: space.md,
        }}
      >
        <AppText variant="caption" tone="secondary">
          {t('referral.yourCode')}
        </AppText>
        <AppText
          variant="subtitle"
          script="latin"
          weight="bold"
          tabular
          style={{ color: colors.primary, letterSpacing: 2 }}
        >
          {code}
        </AppText>
      </View>

      <View style={{ height: space.md }} />

      <Button variant="secondary" label={t('referral.share')} onPress={onShare} />
    </Card>
  );
}
