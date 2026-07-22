import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { InviteCard } from '@/components/InviteCard';
import { LoyaltyStrip } from '@/components/LoyaltyStrip';
import { PromoStrip } from '@/components/PromoStrip';
import { TrustStrip } from '@/components/TrustStrip';
import { WelcomeOfferCard } from '@/components/WelcomeOfferCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FadeIn } from '@/components/ui/FadeIn';
import { IconTile } from '@/components/ui/IconTile';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip, chipKindForStatus } from '@/components/ui/StatusChip';
import { useContent } from '@/services/appInfo';
import { useNotifications } from '@/services/notifications';
import { useOrders } from '@/services/orders';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';

const ACTIVE_STATUSES = new Set([
  'submitted',
  'confirmed',
  'assigned',
  'en_route',
  'in_progress',
  'awaiting_approval',
  'on_hold',
]);

export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const token = useAuth((s) => s.token);
  const orders = useOrders();
  const notifications = useNotifications();
  const content = useContent();
  const isUrdu = i18n.language === 'ur';

  const activeOrder = orders.data?.orders.find((o) => ACTIVE_STATUSES.has(o.status));
  const unread = (notifications.data?.notifications ?? []).some((n) => !n.readAt);
  const banners = content.data?.banners ?? [];

  // Time-aware greeting + a tip that rotates by the day, so the home screen
  // feels a little alive rather than static on every open.
  const hour = new Date().getHours();
  const greetKey = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : hour < 20 ? 'evening' : 'night';
  const TIP_COUNT = 5;
  const tip = t(`home.tips.${new Date().getDate() % TIP_COUNT}`);

  return (
    <Screen>
      {/* Block 1 — header: brand lockup, then greeting + city */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flexShrink: 1 }}>
          <BrandMark size={30} />
          <View style={{ height: space.md }} />
          <AppText variant="title" accessibilityRole="header">
            {t(`home.greet.${greetKey}`)}
            {user?.name ? `${isUrdu ? '،' : ','} ${user.name}` : ''}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <AppText variant="caption" tone="secondary">
              {isUrdu ? 'نارووال' : 'Narowal'}
            </AppText>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('tabs.notifications')}
          onPress={() => router.push('/notifications')}
          hitSlop={2} // 44px visual + 2px slop = the 48px spec floor
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Ionicons name="notifications-outline" size={22} color={colors.textPrimary} />
          {unread ? (
            <View
              style={{
                position: 'absolute',
                top: 9,
                end: 10,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.danger,
              }}
            />
          ) : null}
        </Pressable>
      </View>

      <View style={{ height: space.xl }} />

      {/* Discount hero — the first thing a customer with credit sees. Renders
          nothing when they have no discount, so it never adds clutter. */}
      {token ? <WelcomeOfferCard /> : null}

      {/* Block 2 — hero slot: skeleton while orders load (avoids the trust-strip
          → active-order flash), then active order OR trust strip. */}
      {token && orders.isLoading ? (
        <Skeleton height={96} />
      ) : activeOrder ? (
        <Card
          variant="hero"
          onPress={() => router.push({ pathname: '/order/[id]', params: { id: activeOrder.id } })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <StatusChip
              kind={chipKindForStatus(activeOrder.status)}
              label={t(`orders.status.${activeOrder.status}`, activeOrder.status)}
            />
            <AppText variant="caption" tone="secondary" script="latin" tabular>
              {activeOrder.orderNo}
            </AppText>
          </View>
          <View style={{ height: space.md }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconTile icon="construct" tintIndex={activeOrder.service.categoryId} />
            <AppText variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>
              {activeOrder.description ||
                (isUrdu ? activeOrder.service.nameUr : activeOrder.service.nameEn)}
            </AppText>
          </View>
        </Card>
      ) : (
        <Card variant="trust">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Ionicons name="shield-checkmark" size={20} color={colors.accent} />
            <AppText variant="body" style={{ flex: 1, fontSize: 14, lineHeight: isUrdu ? 26 : 20 }}>
              {isUrdu ? 'پہلے قیمت، پھر کام — تخمینہ بالکل مفت' : 'Price first, then work — estimates are always free'}
            </AppText>
          </View>
        </Card>
      )}

      <View style={{ height: space.section }} />

      {/* Block 2.5 — the one primary action: "what do you need?" → the request
          screen. inDrive-simple: type it, name your price, send. */}
      <FadeIn delay={60}>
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
              <Ionicons name="add" size={26} color={colors.onPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">{t('home.whatDoYouNeed')}</AppText>
              <AppText variant="caption" tone="secondary">
                {t('home.requestSubtitle')}
              </AppText>
            </View>
            <Ionicons
              name={isUrdu ? 'chevron-back' : 'chevron-forward'}
              size={20}
              color={colors.textSecondary}
            />
          </View>
        </Card>
      </FadeIn>

      {/* Rotating tip — a small daily nudge so the screen has a pulse. */}
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.md, paddingHorizontal: 4 }}
      >
        <Ionicons name="bulb-outline" size={14} color={colors.accent} />
        <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
          {tip}
        </AppText>
      </View>

      {/* Trust proof — verified staff, receipts, tasks done in Narowal. */}
      <View style={{ height: space.section }} />
      <TrustStrip />

      <View style={{ height: space.section }} />

      {/* Block 4 — promos the owner publishes from the admin panel. Renders
          nothing when there are none, so the screen never grows an empty
          shelf. */}
      {banners.length ? (
        <>
          <View style={{ height: space.section }} />
          <PromoStrip banners={banners} />
        </>
      ) : null}

      {/* Block 5 — invite a friend (referral). Renders only when signed in and
          the code is known; a marketing nudge, not the primary action. */}
      {token ? (
        <>
          <View style={{ height: space.section }} />
          <LoyaltyStrip />
          <View style={{ height: space.md }} />
          <InviteCard />
        </>
      ) : null}

      {/* Primary action — also pinned at the bottom for reach. */}
      <View style={{ height: space.section }} />
      <Button label={t('newOrder.title')} onPress={() => router.push('/new-order')} />
    </Screen>
  );
}
