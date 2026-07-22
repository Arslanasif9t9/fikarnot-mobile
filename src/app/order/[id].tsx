import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Platform, Pressable, View } from 'react-native';

import { VoicePlayer } from '@/components/VoicePlayer';
import { APP_SHARE_URL, shareText } from '@/lib/share';
import { useMe } from '@/services/auth';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconTile } from '@/components/ui/IconTile';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip, chipKindForStatus } from '@/components/ui/StatusChip';
import {
  privateFileSource,
  useCancelOrder,
  useOrderDetail,
  useRespondApproval,
  useSubmitRating,
  type OrderDetail,
} from '@/services/orders';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const CANCELLABLE = new Set(['submitted', 'confirmed', 'assigned']);

function money(n: number) {
  return `Rs ${n.toLocaleString('en-PK')}`;
}

export default function OrderDetailScreen() {
  const { t, i18n } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = useOrderDetail(id);
  const order = data?.order;

  return (
    <Screen>
      <ScreenHeader title={order?.orderNo ?? t('orders.details')} />
      {isError && !order ? (
        <EmptyState
          icon="cloud-offline-outline"
          tone="danger"
          title={t('common.error')}
          subtitle={t('common.offlineRetry')}
          actionLabel={t('common.retry')}
          onAction={() => void refetch()}
        />
      ) : isLoading || !order ? (
        <View style={{ gap: space.md }}>
          <Skeleton height={120} />
          <Skeleton height={200} />
        </View>
      ) : (
        <OrderBody order={order} isUrdu={i18n.language === 'ur'} />
      )}
    </Screen>
  );
}

function OrderBody({ order, isUrdu }: { order: OrderDetail; isUrdu: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const cancel = useCancelOrder();
  const approval = useRespondApproval(order.id);
  const rating = useSubmitRating(order.id);
  const me = useMe();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');

  const pendingApproval = order.approvals.find((a) => a.status === 'pending');
  const cancellable = CANCELLABLE.has(order.status);

  const confirmCancel = () => {
    const run = () => cancel.mutate(order.id);
    if (Platform.OS === 'web') return run();
    Alert.alert(order.orderNo, t('orders.cancelConfirm'), [
      { text: t('common.no'), style: 'cancel' },
      { text: t('orders.cancel'), style: 'destructive', onPress: run },
    ]);
  };

  const callStaff = () => {
    if (order.staff?.phone) void Linking.openURL(`tel:${order.staff.phone}`);
  };

  const shareStatus = () => {
    void shareText(
      t('share.orderMessage', {
        orderNo: order.orderNo,
        service: isUrdu ? order.service.nameUr : order.service.nameEn,
        status: t(`orders.status.${order.status}`, order.status),
      }),
    );
  };

  // "Tell a friend" once the job is done — shares the referral message (with
  // the user's code + reward) when we have it, else a plain invite.
  const tellFriend = () => {
    const code = me.data?.user.referralCode;
    const reward = me.data?.user.referralReward ?? 100;
    void shareText(
      code
        ? t('referral.shareMessage', { code, amount: reward, url: APP_SHARE_URL })
        : t('share.inviteMessage', { url: APP_SHARE_URL }),
    );
  };
  const isDone = ['completed', 'delivered', 'paid', 'closed'].includes(order.status);

  const grandTotal =
    (order.pricing?.serviceFeeTotal ?? 0) + (order.pricing?.finalActualCost ?? 0);

  return (
    <View style={{ gap: space.lg }}>
      {/* status + service */}
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <StatusChip
            kind={chipKindForStatus(order.status)}
            label={t(`orders.status.${order.status}`, order.status)}
          />
          <AppText variant="caption" tone="secondary" script="latin">
            {new Date(order.createdAt).toLocaleDateString(isUrdu ? 'ur-PK' : 'en-GB')}
          </AppText>
        </View>
        <View style={{ height: space.md }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <IconTile icon="construct" tintIndex={order.service.categoryId} />
          <AppText variant="subtitle" style={{ flex: 1 }}>
            {isUrdu ? order.service.nameUr : order.service.nameEn}
          </AppText>
        </View>
        {order.address ? (
          <>
            <View style={{ height: space.md }} />
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
              <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
              <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
                {order.address.fullAddress}
              </AppText>
            </View>
          </>
        ) : null}
        {order.beneficiaryName ? (
          <>
            <View style={{ height: space.md }} />
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
              <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
              <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
                {t('orders.forBeneficiary', { name: order.beneficiaryName })}
                {order.beneficiaryPhone ? ` · ${order.beneficiaryPhone}` : ''}
              </AppText>
            </View>
          </>
        ) : null}
      </Card>

      {/* Share status to family on WhatsApp — where people here keep in touch. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('orders.shareStatus')}
        onPress={shareStatus}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: space.sm,
        }}
      >
        <Ionicons name="logo-whatsapp" size={18} color={colors.primary} />
        <AppText variant="caption" tone="brand" weight="bold">
          {t('orders.shareStatus')}
        </AppText>
      </Pressable>

      {/* quote approval */}
      {pendingApproval ? (
        <Card variant="hero">
          <AppText variant="subtitle" tone="brand">
            {t('orders.approvalTitle')}
          </AppText>
          <View style={{ height: space.sm }} />
          <AppText variant="body">
            {t('orders.approvalBody', { amount: pendingApproval.quotedAmount.toLocaleString('en-PK') })}
          </AppText>
          <View style={{ height: space.md }} />
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <Button
              label={t('orders.approve')}
              onPress={() => approval.mutate({ approvalId: pendingApproval.id, decision: 'approved' })}
              loading={approval.isPending}
            />
            <Button
              variant="secondary"
              label={t('orders.reject')}
              onPress={() => approval.mutate({ approvalId: pendingApproval.id, decision: 'rejected' })}
              disabled={approval.isPending}
            />
          </View>
        </Card>
      ) : null}

      {/* worker */}
      {order.staff ? (
        <Card>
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
              <Ionicons name="person" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" tone="secondary">
                {t('orders.worker')}
              </AppText>
              <AppText variant="subtitle">{order.staff.name}</AppText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <Ionicons name="shield-checkmark" size={13} color={colors.accent} />
                <AppText variant="micro" tone="secondary">
                  {t('orders.verifiedWorker')}
                </AppText>
              </View>
            </View>
            <Button size="small" fullWidth={false} label={t('orders.call')} onPress={callStaff} />
          </View>
        </Card>
      ) : null}

      {/* timeline */}
      <Card>
        <AppText variant="subtitle">{t('orders.timeline')}</AppText>
        <View style={{ height: space.md }} />
        {order.timeline.map((h, i) => {
          const last = i === order.timeline.length - 1;
          return (
            <View key={i} style={{ flexDirection: 'row', gap: space.md }}>
              <View style={{ alignItems: 'center' }}>
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: last ? colors.primary : colors.accent,
                  }}
                />
                {i < order.timeline.length - 1 ? (
                  <View style={{ width: 2, flex: 1, minHeight: 24, backgroundColor: colors.border }} />
                ) : null}
              </View>
              <View style={{ flex: 1, paddingBottom: last ? 0 : space.md }}>
                <AppText variant="body" weight="semiBold">
                  {t(`orders.status.${h.toStatus}`, h.toStatus)}
                </AppText>
                <AppText variant="caption" tone="secondary" script="latin">
                  {new Date(h.createdAt).toLocaleString(isUrdu ? 'ur-PK' : 'en-GB', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </AppText>
              </View>
            </View>
          );
        })}
      </Card>

      {/* details: description / voice / photos */}
      {order.description || order.voiceNoteUrl || order.photoUrls.length ? (
        <Card>
          <AppText variant="subtitle">{t('orders.details')}</AppText>
          <View style={{ height: space.md }} />
          {order.description ? (
            <AppText variant="body" style={{ marginBottom: space.md }}>
              {order.description}
            </AppText>
          ) : null}
          {order.voiceNoteUrl ? (
            <View style={{ marginBottom: space.md }}>
              <VoicePlayer source={privateFileSource(order.voiceNoteUrl)} />
            </View>
          ) : null}
          {order.photoUrls.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {order.photoUrls.map((key) => (
                <Image
                  key={key}
                  source={privateFileSource(key)}
                  style={{ width: 72, height: 72, borderRadius: radius.md }}
                  contentFit="cover"
                />
              ))}
            </View>
          ) : null}
        </Card>
      ) : null}

      {/* pricing */}
      {order.pricing ? (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
            <AppText variant="body" tone="secondary">
              {t('orders.feeTotal')}
            </AppText>
            <AppText variant="body" script="latin" tabular>
              {money(order.pricing.serviceFeeTotal)}
            </AppText>
          </View>
          {order.pricing.finalActualCost != null ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
              <AppText variant="body" tone="secondary">
                {t('orders.goodsCost')}
              </AppText>
              <AppText variant="body" script="latin" tabular>
                {money(order.pricing.finalActualCost)}
              </AppText>
            </View>
          ) : null}
          {order.pricing.finalActualCost != null ? (
            <>
              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: space.sm }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                <AppText variant="subtitle">{t('orders.grandTotal')}</AppText>
                <AppText variant="subtitle" script="latin" tabular>
                  {money(grandTotal)}
                </AppText>
              </View>
            </>
          ) : null}
        </Card>
      ) : null}

      {/* rating */}
      {order.rating ? (
        <Card>
          <AppText variant="subtitle">{t('orders.rated')}</AppText>
          <View style={{ height: space.sm }} />
          <Stars value={order.rating.stars} />
        </Card>
      ) : order.canRate ? (
        <Card>
          <AppText variant="subtitle">{t('orders.rateTitle')}</AppText>
          <View style={{ height: space.md }} />
          <Stars value={stars} onChange={setStars} />
          <View style={{ height: space.md }} />
          <Input
            value={comment}
            onChangeText={setComment}
            placeholder={t('orders.ratePlaceholder')}
            multilineArea
          />
          <View style={{ height: space.md }} />
          <Button
            label={t('orders.rateSubmit')}
            onPress={() => rating.mutate({ stars, comment: comment.trim() || undefined })}
            disabled={stars === 0}
            loading={rating.isPending}
          />
        </Card>
      ) : null}

      {/* tell a friend — once the job is done */}
      {isDone ? (
        <Card variant="trust">
          <AppText variant="subtitle">{t('orders.doneShareTitle')}</AppText>
          <View style={{ height: space.sm }} />
          <AppText variant="caption" tone="secondary">
            {t('orders.doneShareBody')}
          </AppText>
          <View style={{ height: space.md }} />
          <Button
            variant="secondary"
            icon={<Ionicons name="logo-whatsapp" size={20} color={colors.primary} />}
            label={t('orders.doneShare')}
            onPress={tellFriend}
          />
        </Card>
      ) : null}

      {/* cancel */}
      {cancellable ? (
        <Button
          variant="destructive"
          label={t('orders.cancel')}
          onPress={confirmCancel}
          loading={cancel.isPending}
        />
      ) : null}

      <View style={{ height: space.section }} />
    </View>
  );
}

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: space.sm }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          accessibilityRole="button"
          accessibilityLabel={`${n}`}
          disabled={!onChange}
          onPress={() => onChange?.(n)}
          hitSlop={6}
        >
          <Ionicons
            name={n <= value ? 'star' : 'star-outline'}
            size={32}
            color={n <= value ? colors.warning : colors.textSecondary}
          />
        </Pressable>
      ))}
    </View>
  );
}
