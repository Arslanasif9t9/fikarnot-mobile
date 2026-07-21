import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { PromoStrip } from '@/components/PromoStrip';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FadeIn } from '@/components/ui/FadeIn';
import { IconTile } from '@/components/ui/IconTile';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip, chipKindForStatus } from '@/components/ui/StatusChip';
import { useContent } from '@/services/appInfo';
import { categoryIcon, useCatalog } from '@/services/catalog';
import { useNotifications } from '@/services/notifications';
import { useOrders } from '@/services/orders';
import { space, radius } from '@/theme/tokens';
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
  const catalog = useCatalog();
  const orders = useOrders();
  const notifications = useNotifications();
  const content = useContent();
  const isUrdu = i18n.language === 'ur';

  const categories = catalog.data?.categories ?? [];
  const activeOrder = orders.data?.orders.find((o) => ACTIVE_STATUSES.has(o.status));
  const unread = (notifications.data?.notifications ?? []).some((n) => !n.readAt);
  const banners = content.data?.banners ?? [];
  // Orders arrive newest-first, so the first completed one is the latest.
  const lastCompleted = orders.data?.orders.find((o) => o.status === 'completed');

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
              {isUrdu ? activeOrder.service.nameUr : activeOrder.service.nameEn}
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

      {/* Block 2.5 — voice-first ordering. For customers who find forms hard,
          this is the fastest way in: talk, and we understand. This is what sets
          FikarNot apart from a form-heavy services app. */}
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
              <Ionicons name="mic" size={24} color={colors.onPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">{t('home.voiceTitle')}</AppText>
              <AppText variant="caption" tone="secondary">
                {t('home.voiceSubtitle')}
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

      <View style={{ height: space.section }} />

      {/* Block 3 — services grid (live catalog) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="subtitle" accessibilityRole="header">
          {t('home.categories')}
        </AppText>
      </View>
      <View style={{ height: space.md }} />
      {catalog.isLoading ? (
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Skeleton height={110} width="31%" />
          <Skeleton height={110} width="31%" />
          <Skeleton height={110} width="31%" />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {categories.map((cat, i) => (
            <Pressable
              key={cat.id}
              accessibilityRole="button"
              accessibilityLabel={isUrdu ? cat.nameUr : cat.nameEn}
              onPress={() =>
                router.push({ pathname: '/new-order', params: { categoryId: String(cat.id) } })
              }
              style={({ pressed }) => ({
                width: '31%' as const,
                flexGrow: 1,
                maxWidth: '32%' as const,
                backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'flex-start',
                paddingVertical: space.lg,
                paddingHorizontal: space.sm,
                gap: space.sm,
              })}
            >
              <IconTile icon={categoryIcon(cat) as never} tintIndex={i} size={48} />
              {/* Two lines: English category names ("Repair & Technical")
                  do not fit one line in a 31%-wide tile. */}
              <AppText
                variant="caption"
                weight="semiBold"
                align="center"
                style={{ fontSize: 13 }}
                numberOfLines={2}
              >
                {isUrdu ? cat.nameUr : cat.nameEn}
              </AppText>
            </Pressable>
          ))}
        </View>
      )}

      {/* Block 4 — promos the owner publishes from the admin panel. Renders
          nothing when there are none, so the screen never grows an empty
          shelf. */}
      {banners.length ? (
        <>
          <View style={{ height: space.section }} />
          <PromoStrip banners={banners} />
        </>
      ) : null}

      {/* Block 5 — one-tap repeat of the last finished job. Most errands here
          recur (same gas cylinder, same medicine run), and re-ordering was
          otherwise a four-step walk through the wizard. */}
      {lastCompleted ? (
        <>
          <View style={{ height: space.section }} />
          <AppText variant="subtitle" accessibilityRole="header">
            {t('home.again')}
          </AppText>
          <View style={{ height: space.md }} />
          <Card
            onPress={() =>
              router.push({
                pathname: '/new-order',
                params: {
                  categoryId: String(lastCompleted.service.categoryId),
                  serviceId: String(lastCompleted.service.id),
                },
              })
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <IconTile icon="repeat" tintIndex={lastCompleted.service.categoryId} />
              <AppText variant="body" weight="semiBold" style={{ flex: 1 }} numberOfLines={1}>
                {isUrdu ? lastCompleted.service.nameUr : lastCompleted.service.nameEn}
              </AppText>
              <AppText variant="caption" tone="brand" weight="bold">
                {t('home.againAction')}
              </AppText>
            </View>
          </Card>
        </>
      ) : null}

      {/* Block 6 — the one primary action on this screen. A tile opens the
          wizard pre-filled with its category; this opens it unfiltered, for
          anyone who does not see their job in the grid. */}
      <View style={{ height: space.section }} />
      <Button label={t('newOrder.title')} onPress={() => router.push('/new-order')} />
    </Screen>
  );
}
