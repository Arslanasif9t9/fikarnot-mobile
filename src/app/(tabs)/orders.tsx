import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconTile } from '@/components/ui/IconTile';
import { ListItem } from '@/components/ui/ListItem';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip, chipKindForStatus } from '@/components/ui/StatusChip';
import { useOrders, type OrderListItem } from '@/services/orders';
import { space } from '@/theme/tokens';
import { useAuth } from '@/stores/auth';

function formatDate(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale === 'ur' ? 'ur-PK' : 'en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export default function OrdersScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const { data, isLoading, isError, refetch, isRefetching } = useOrders();
  const isUrdu = i18n.language === 'ur';
  const orders = data?.orders ?? [];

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
      icon="receipt-outline"
      title={t('orders.empty')}
      subtitle={t('orders.emptyHint')}
      actionLabel={!token ? t('profile.login') : undefined}
      onAction={!token ? () => router.push('/(auth)/email') : undefined}
    />
  );

  const renderItem = ({ item }: { item: OrderListItem }) => (
    <ListItem
      title={item.description || (isUrdu ? item.service.nameUr : item.service.nameEn)}
      subtitle={`${item.orderNo} · ${formatDate(item.createdAt, i18n.language)}`}
      leading={<IconTile icon="construct" tintIndex={item.service.categoryId} />}
      trailing={
        <StatusChip
          kind={chipKindForStatus(item.status)}
          label={t(`orders.status.${item.status}`, item.status)}
        />
      }
      onPress={() => router.push({ pathname: '/order/[id]', params: { id: item.id } })}
    />
  );

  return (
    <Screen scroll={false}>
      <AppText variant="title" accessibilityRole="header">
        {t('orders.title')}
      </AppText>
      <View style={{ height: space.md }} />
      {isLoading && token ? (
        <View style={{ gap: space.md }}>
          <Skeleton height={64} />
          <Skeleton height={64} />
          <Skeleton height={64} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id}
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
