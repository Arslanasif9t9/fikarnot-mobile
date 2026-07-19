import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconTile } from '@/components/ui/IconTile';
import { ListItem } from '@/components/ui/ListItem';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useMarkAllRead,
  useNotifications,
  type AppNotification,
} from '@/services/notifications';
import { space } from '@/theme/tokens';
import { useAuth } from '@/stores/auth';

function timeAgo(iso: string, locale: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return locale === 'ur' ? `${mins} منٹ پہلے` : `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return locale === 'ur' ? `${hours} گھنٹے پہلے` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  return locale === 'ur' ? `${days} دن پہلے` : `${days}d ago`;
}

const ICON_BY_TYPE: Record<string, { icon: string; tint: number }> = {
  order_confirmed: { icon: 'checkmark-circle', tint: 2 },
  order_assigned: { icon: 'person', tint: 4 },
  order_en_route: { icon: 'navigate', tint: 1 },
  order_in_progress: { icon: 'hammer', tint: 3 },
  order_awaiting_approval: { icon: 'alert-circle', tint: 1 },
  order_completed: { icon: 'checkmark-done', tint: 2 },
  order_delivered: { icon: 'cube', tint: 2 },
  order_paid: { icon: 'cash', tint: 2 },
  order_on_hold: { icon: 'pause-circle', tint: 5 },
  order_cancelled: { icon: 'close-circle', tint: 5 },
};

export default function NotificationsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const { data, isLoading, isError, refetch, isRefetching } = useNotifications();
  const markAllRead = useMarkAllRead();
  const isUrdu = i18n.language === 'ur';
  const items = data?.notifications ?? [];
  const hasUnread = items.some((n) => !n.readAt);

  // Mark all read only while THIS tab is focused (bottom-tab screens stay
  // mounted, so a plain effect would fire even after the user left). The timer
  // is cancelled on blur, so a quick tab-away doesn't clear unread.
  useFocusEffect(
    useCallback(() => {
      if (!hasUnread || markAllRead.isPending) return;
      const id = setTimeout(() => markAllRead.mutate(), 1500);
      return () => clearTimeout(id);
    }, [hasUnread]), // eslint-disable-line react-hooks/exhaustive-deps
  );

  const empty = isError ? (
    <EmptyState
      icon="cloud-offline-outline"
      tone="danger"
      title={t('common.error')}
      subtitle={t('common.offlineRetry')}
      actionLabel={t('common.retry')}
      onAction={() => void refetch()}
    />
  ) : (
    <EmptyState
      icon="notifications-off-outline"
      title={t('notifications.empty')}
      subtitle={t('notifications.emptyHint')}
      actionLabel={!token ? t('profile.login') : undefined}
      onAction={!token ? () => router.push('/(auth)/email') : undefined}
    />
  );

  const renderItem = ({ item }: { item: AppNotification }) => {
    const meta = ICON_BY_TYPE[item.type] ?? { icon: 'notifications', tint: 0 };
    return (
      <ListItem
        title={isUrdu ? item.titleUr : item.titleEn}
        subtitle={`${isUrdu ? item.bodyUr : item.bodyEn} · ${timeAgo(item.createdAt, i18n.language)}`}
        leading={<IconTile icon={meta.icon as never} tintIndex={meta.tint} />}
        unread={!item.readAt}
        onPress={
          item.orderId
            ? () => router.push({ pathname: '/order/[id]', params: { id: item.orderId! } })
            : undefined
        }
      />
    );
  };

  return (
    <Screen scroll={false}>
      <AppText variant="title" accessibilityRole="header">
        {t('notifications.title')}
      </AppText>
      <View style={{ height: space.md }} />
      {isLoading && token ? (
        <View style={{ gap: space.md }}>
          <Skeleton height={64} />
          <Skeleton height={64} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          renderItem={renderItem}
          ListEmptyComponent={empty}
          onRefresh={() => void refetch()}
          refreshing={isRefetching}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: space.xxxl }}
        />
      )}
    </Screen>
  );
}
