import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Celebration } from '@/components/Celebration';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ApiError } from '@/lib/api';
import { shareText } from '@/lib/share';
import { useAddresses } from '@/services/addresses';
import { useMe } from '@/services/auth';
import { createOrder } from '@/services/orders';
import { redeemPromo } from '@/services/promo';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';

/**
 * inDrive-style task request — one screen: say what you need, where, and
 * optionally your price. No service list, no delivery tiers, no fixed fee. The
 * operator sends a price you approve.
 */
export default function NewRequestScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const token = useAuth((s) => s.token);
  const { data: addressData } = useAddresses();
  const me = useMe();
  const availableCredit = me.data?.user.availableCredit ?? 0;

  const [description, setDescription] = useState('');
  const [offer, setOffer] = useState('');
  const [addressId, setAddressId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<{ orderId: string; orderNo: string } | null>(null);
  const [promo, setPromo] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [forSomeone, setForSomeone] = useState(false);
  const [benName, setBenName] = useState('');
  const [benPhone, setBenPhone] = useState('');

  const applyPromo = async () => {
    const code = promo.trim();
    if (!code) return;
    setPromoLoading(true);
    setPromoMsg(null);
    try {
      const res = await redeemPromo(code);
      await me.refetch();
      setPromo('');
      setPromoMsg({ ok: true, text: t('newOrder.promoApplied', { amount: res.amount }) });
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setPromoMsg({ ok: false, text: t(`newOrder.promoErrors.${key}`, t('newOrder.promoErrors.invalidPromo')) });
    } finally {
      setPromoLoading(false);
    }
  };

  const addresses = addressData?.addresses ?? [];
  // Default to the saved default address without an effect — the user can still
  // tap another one.
  const selectedAddressId =
    addressId ?? (addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? null;

  const canSend = !!description.trim() && !!selectedAddressId && !!token;

  const place = async () => {
    if (!selectedAddressId || !description.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await createOrder({
        addressId: selectedAddressId,
        description: description.trim(),
        offer: offer ? parseInt(offer, 10) : undefined,
        beneficiaryName: forSomeone && benName.trim() ? benName.trim() : undefined,
        beneficiaryPhone: forSomeone && benPhone.trim() ? benPhone.trim() : undefined,
      });
      setPlaced({ orderId: res.orderId, orderNo: res.orderNo });
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`newOrder.errors.${key}`, t('auth.errors.errorGeneric')));
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Success ----------
  if (placed) {
    const shareMessage = t('newOrder.shareMessage', {
      orderNo: placed.orderNo,
      service: description.trim(),
      url: 'https://fikarnot.vercel.app',
    });
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg }}>
          <Celebration />
          <AppText variant="title" align="center">
            {t('newOrder.success')}
          </AppText>
          <AppText variant="body" tone="secondary" align="center" style={{ maxWidth: 320 }}>
            {t('newOrder.waitingPrice')}
          </AppText>
          <AppText variant="caption" tone="secondary" align="center" script="latin">
            {placed.orderNo}
          </AppText>
        </View>
        <Button
          icon={<Ionicons name="logo-whatsapp" size={20} color={colors.onPrimary} />}
          label={t('newOrder.shareWhatsapp')}
          onPress={() => void shareText(shareMessage)}
        />
        <View style={{ height: space.md }} />
        <Button
          variant="secondary"
          label={t('newOrder.viewOrder')}
          onPress={() => router.replace({ pathname: '/order/[id]', params: { id: placed.orderId } })}
        />
        <View style={{ height: space.md }} />
        <Button variant="ghost" label={t('common.ok')} onPress={() => router.replace('/(tabs)')} />
      </Screen>
    );
  }

  // ---------- Not logged in ----------
  if (!token) {
    return (
      <Screen>
        <ScreenHeader title={t('newOrder.title')} onBack={() => router.back()} />
        <View style={{ alignItems: 'center', gap: space.lg, paddingTop: 60 }}>
          <AppText variant="body" tone="secondary" align="center">
            {t('newOrder.errors.notLoggedIn')}
          </AppText>
          <Button fullWidth={false} label={t('profile.login')} onPress={() => router.push('/(auth)/email')} />
        </View>
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Screen bottomInset={92}>
          <ScreenHeader title={t('newOrder.title')} onBack={() => router.back()} />

          {/* What do you need? */}
          <AppText variant="subtitle">{t('newOrder.taskTitle')}</AppText>
          <View style={{ height: space.sm }} />
          <Input
            value={description}
            onChangeText={(v) => {
              setDescription(v);
              if (error) setError(null);
            }}
            placeholder={t('newOrder.taskPlaceholder')}
            multilineArea
            autoFocus
          />

          {/* Where? */}
          <View style={{ height: space.section }} />
          <AppText variant="subtitle">{t('newOrder.stepAddress')}</AppText>
          <View style={{ height: space.sm }} />
          {addresses.length === 0 ? (
            <Button
              variant="secondary"
              icon={<Ionicons name="add" size={20} color={colors.primary} />}
              label={t('newOrder.addAddress')}
              onPress={() => router.push('/address-form')}
            />
          ) : (
            <View style={{ gap: space.md }}>
              {addresses.map((a) => {
                const active = a.id === selectedAddressId;
                return (
                  <Card key={a.id} variant={active ? 'hero' : 'default'} onPress={() => setAddressId(a.id)}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                      <Ionicons
                        name={active ? 'radio-button-on' : 'radio-button-off'}
                        size={22}
                        color={active ? colors.primary : colors.textSecondary}
                      />
                      <View style={{ flex: 1 }}>
                        <AppText variant="subtitle">{a.label}</AppText>
                        <AppText variant="caption" tone="secondary" numberOfLines={1}>
                          {a.fullAddress}
                        </AppText>
                      </View>
                    </View>
                  </Card>
                );
              })}
              <Button
                variant="ghost"
                icon={<Ionicons name="add" size={20} color={colors.primary} />}
                label={t('newOrder.addAddress')}
                onPress={() => router.push('/address-form')}
              />
            </View>
          )}

          {/* For someone else? (Walidain Care) */}
          <View style={{ height: space.section }} />
          <Card onPress={() => setForSomeone((v) => !v)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Ionicons
                name={forSomeone ? 'checkbox' : 'square-outline'}
                size={24}
                color={forSomeone ? colors.primary : colors.textSecondary}
              />
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle">{t('newOrder.forSomeoneTitle')}</AppText>
                <AppText variant="caption" tone="secondary">
                  {t('newOrder.forSomeoneHint')}
                </AppText>
              </View>
            </View>
          </Card>
          {forSomeone ? (
            <>
              <View style={{ height: space.md }} />
              <Input
                label={t('newOrder.beneficiaryName')}
                value={benName}
                onChangeText={setBenName}
                placeholder={t('newOrder.beneficiaryNamePlaceholder')}
              />
              <View style={{ height: space.md }} />
              <Input
                ltr
                label={t('newOrder.beneficiaryPhone')}
                value={benPhone}
                onChangeText={(v) => setBenPhone(v.replace(/[^0-9]/g, '').slice(0, 11))}
                keyboardType="number-pad"
                placeholder="03XXXXXXXXX"
              />
            </>
          ) : null}

          {/* Your rate (optional) */}
          <View style={{ height: space.section }} />
          <AppText variant="subtitle">{t('newOrder.offerTitle')}</AppText>
          <View style={{ height: space.xs }} />
          <AppText variant="caption" tone="secondary">
            {t('newOrder.offerHelp')}
          </AppText>
          <View style={{ height: space.md }} />
          <Input
            ltr
            label={t('newOrder.offerLabel')}
            value={offer}
            onChangeText={(v) => {
              const n = v.replace(/[^0-9]/g, '');
              setOffer(n && parseInt(n, 10) > 1_000_000 ? '1000000' : n);
            }}
            keyboardType="number-pad"
            placeholder={t('newOrder.offerPlaceholder')}
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: space.md,
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.md,
              paddingVertical: space.sm,
              paddingHorizontal: space.md,
            }}
          >
            <Ionicons name="pricetag-outline" size={16} color={colors.accent} />
            <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
              {t('newOrder.priceNote')}
            </AppText>
          </View>

          {/* Promo code */}
          <View style={{ height: space.section }} />
          <AppText variant="subtitle">{t('newOrder.promoTitle')}</AppText>
          <View style={{ height: space.sm }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Input
                ltr
                value={promo}
                onChangeText={(v) => {
                  setPromo(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40));
                  if (promoMsg) setPromoMsg(null);
                }}
                autoCapitalize="characters"
                placeholder={t('newOrder.promoPlaceholder')}
              />
            </View>
            <Button
              variant="secondary"
              size="small"
              fullWidth={false}
              label={t('newOrder.promoApply')}
              onPress={() => void applyPromo()}
              loading={promoLoading}
            />
          </View>
          {promoMsg ? (
            <>
              <View style={{ height: space.sm }} />
              <AppText
                variant="caption"
                weight="bold"
                style={{ color: promoMsg.ok ? colors.primary : colors.danger }}
              >
                {promoMsg.text}
              </AppText>
            </>
          ) : null}

          {availableCredit > 0 ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginTop: space.md,
                backgroundColor: colors.primarySoft,
                borderRadius: radius.md,
                paddingVertical: space.sm,
                paddingHorizontal: space.md,
              }}
            >
              <Ionicons name="gift" size={16} color={colors.primary} />
              <AppText variant="caption" weight="bold" style={{ flex: 1, color: colors.primary }}>
                {t('referral.creditLine', { amount: availableCredit })}
              </AppText>
            </View>
          ) : null}

          {error ? (
            <>
              <View style={{ height: space.md }} />
              <AppText variant="caption" tone="danger">
                {error}
              </AppText>
            </>
          ) : null}

          <View style={{ height: space.section }} />
        </Screen>

        {/* Sticky CTA */}
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingHorizontal: space.gutter,
            paddingTop: space.md,
            paddingBottom: space.xl,
            backgroundColor: colors.bg,
            borderTopWidth: 1,
            borderTopColor: colors.border,
          }}
        >
          <Button
            label={t('newOrder.placeOrder')}
            onPress={() => void place()}
            loading={submitting}
            disabled={!canSend}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
