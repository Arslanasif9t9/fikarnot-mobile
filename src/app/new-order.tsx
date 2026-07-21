import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { Celebration } from '@/components/Celebration';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { Input } from '@/components/ui/Input';
import { ListItem } from '@/components/ui/ListItem';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { Segmented } from '@/components/ui/Segmented';
import { ApiError } from '@/lib/api';
import { pickPhotos } from '@/lib/media';
import { estimateFee } from '@/lib/pricing';
import { shareText } from '@/lib/share';
import { useCatalog, type CatalogService } from '@/services/catalog';
import { useAddresses } from '@/services/addresses';
import { createOrder } from '@/services/orders';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';

type Urgency = 'standard' | 'express' | 'emergency';
const STEPS = 4;

function money(n: number) {
  return `Rs ${n.toLocaleString('en-PK')}`;
}

export default function NewOrderScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { categoryId } = useLocalSearchParams<{ categoryId?: string }>();
  const isUrdu = i18n.language === 'ur';
  const token = useAuth((s) => s.token);

  const { data: catalog } = useCatalog();
  const { data: addressData } = useAddresses();

  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [urgency, setUrgency] = useState<Urgency>('standard');
  const [description, setDescription] = useState('');
  const [voiceUri, setVoiceUri] = useState<string | null>(null);
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [goodsValue, setGoodsValue] = useState('');
  const [addressId, setAddressId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [placed, setPlaced] = useState<{ orderId: string; orderNo: string } | null>(null);

  // react-compiler auto-memoizes these derivations — no manual useMemo needed.
  const categories = catalog?.categories ?? [];
  const services: CatalogService[] = categoryId
    ? (categories.find((c) => String(c.id) === categoryId)?.services ?? [])
    : categories.flatMap((c) => c.services);

  const service = services.find((s) => s.id === serviceId) ?? null;
  const addresses = addressData?.addresses ?? [];
  const address = addresses.find((a) => a.id === addressId) ?? null;

  // Preselect default address when reaching the address step.
  const ensureDefaultAddress = () => {
    if (!addressId && addresses.length) {
      setAddressId((addresses.find((a) => a.isDefault) ?? addresses[0]).id);
    }
  };

  const urgencyTiers = catalog?.config?.urgencyTiers ?? [
    { key: 'standard', labelEn: 'Standard', labelUr: 'عام', multiplierPct: 100 },
    { key: 'express', labelEn: 'Express', labelUr: 'جلدی', multiplierPct: 130 },
    { key: 'emergency', labelEn: 'Emergency', labelUr: 'ہنگامی', multiplierPct: 160 },
  ];

  const fee =
    catalog?.config && service
      ? estimateFee(catalog.config, {
          serviceId: service.id,
          zoneId: address?.zoneId ?? null,
          urgencyKey: urgency,
          goodsValue: goodsValue ? parseInt(goodsValue, 10) : null,
          serviceHasGoodsValue: service.hasGoodsValue,
        })
      : null;

  const prescriptionMissing = !!service?.requiresPrescription && photoUris.length === 0;

  const canContinue = () => {
    if (step === 0) return !!serviceId;
    if (step === 1) return !prescriptionMissing;
    if (step === 2) return !!addressId;
    return true;
  };

  const next = () => {
    setError(null);
    if (step === 1 && addresses.length && !addressId) ensureDefaultAddress();
    setStep((s) => Math.min(STEPS - 1, s + 1));
  };
  const back = () => {
    if (step === 0) {
      router.back();
      return;
    }
    setError(null);
    setStep((s) => s - 1);
  };

  const addPhotos = async () => {
    const picked = await pickPhotos(4 - photoUris.length);
    if (picked.length) setPhotoUris((p) => [...p, ...picked].slice(0, 4));
  };

  const place = async () => {
    if (!serviceId || !addressId) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await createOrder({
        serviceId,
        addressId,
        urgencyKey: urgency,
        goodsValue: goodsValue ? parseInt(goodsValue, 10) : undefined,
        description: description.trim() || undefined,
        voiceUri,
        photoUris,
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
      service: service ? (isUrdu ? service.nameUr : service.nameEn) : '',
      url: 'https://fikarnot.vercel.app',
    });
    return (
      <Screen scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg }}>
          {/* Celebration replays on mount — the "befikar" moment the app is named for. */}
          <Celebration />
          <AppText variant="title" align="center">
            {t('newOrder.success')}
          </AppText>
          <AppText variant="body" tone="secondary" align="center" style={{ maxWidth: 320 }}>
            {t('newOrder.befikar')}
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

  const stepTitle = [
    t('newOrder.stepService'),
    t('newOrder.stepDetails'),
    t('newOrder.stepAddress'),
    t('newOrder.stepConfirm'),
  ][step];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen bottomInset={92}>
        <ScreenHeader
          title={stepTitle}
          onBack={back}
          trailing={
            <AppText variant="caption" tone="secondary" script="latin" tabular>
              {step + 1}/{STEPS}
            </AppText>
          }
        />

        {/* progress bar */}
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.lg }}>
          {Array.from({ length: STEPS }, (_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 2,
                backgroundColor: i <= step ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>

        {/* ---------- Step 0: service ---------- */}
        {step === 0 ? (
          <Card style={{ paddingVertical: 0 }}>
            {services.map((s, i) => (
              <ListItem
                key={s.id}
                title={isUrdu ? s.nameUr : s.nameEn}
                leading={<IconTile icon="construct" tintIndex={s.categoryId} />}
                trailing={
                  serviceId === s.id ? (
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  ) : undefined
                }
                divider={i < services.length - 1}
                onPress={() => {
                  setServiceId(s.id);
                  setStep(1);
                }}
              />
            ))}
          </Card>
        ) : null}

        {/* ---------- Step 1: details ---------- */}
        {step === 1 ? (
          <View style={{ gap: space.lg }}>
            <View style={{ gap: space.sm }}>
              <AppText variant="caption">{t('newOrder.urgencyLabel')}</AppText>
              <Segmented<Urgency>
                value={urgency}
                onChange={setUrgency}
                options={urgencyTiers.slice(0, 3).map((tier) => ({
                  value: tier.key as Urgency,
                  label: isUrdu ? tier.labelUr : tier.labelEn,
                }))}
              />
            </View>

            <Input
              label={t('newOrder.descriptionLabel')}
              value={description}
              onChangeText={setDescription}
              placeholder={t('newOrder.descriptionPlaceholder')}
              multilineArea
            />

            <VoiceRecorder value={voiceUri} onChange={setVoiceUri} />

            {/* photos */}
            <View style={{ gap: space.sm }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {photoUris.map((uri) => (
                  <View key={uri}>
                    <Image
                      source={{ uri }}
                      style={{ width: 72, height: 72, borderRadius: radius.md }}
                      contentFit="cover"
                    />
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setPhotoUris((p) => p.filter((u) => u !== uri))}
                      hitSlop={8}
                      style={{
                        position: 'absolute',
                        top: -6,
                        end: -6,
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: colors.danger,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="close" size={16} color={colors.onDanger} />
                    </Pressable>
                  </View>
                ))}
                {photoUris.length < 4 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('newOrder.addPhoto')}
                    onPress={() => void addPhotos()}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: radius.md,
                      borderWidth: 1.5,
                      borderColor: prescriptionMissing ? colors.danger : colors.border,
                      borderStyle: 'dashed',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 2,
                    }}
                  >
                    <Ionicons name="camera-outline" size={22} color={colors.textSecondary} />
                    <AppText variant="micro" tone="secondary">
                      {t('newOrder.addPhoto')}
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
              {prescriptionMissing ? (
                <AppText variant="caption" tone="danger">
                  {t('newOrder.prescriptionRequired')}
                </AppText>
              ) : null}
            </View>

            {service?.hasGoodsValue ? (
              <Input
                ltr
                label={t('newOrder.goodsValueLabel')}
                value={goodsValue}
                // Clamp to the server's 1,000,000 cap so the preview + Place
                // button never promise a value the server will reject.
                onChangeText={(v) => {
                  const n = v.replace(/[^0-9]/g, '');
                  setGoodsValue(n && parseInt(n, 10) > 1_000_000 ? '1000000' : n);
                }}
                keyboardType="number-pad"
                placeholder="0"
              />
            ) : null}
          </View>
        ) : null}

        {/* ---------- Step 2: address ---------- */}
        {step === 2 ? (
          !token ? (
            <View style={{ alignItems: 'center', gap: space.lg, paddingTop: 40 }}>
              <AppText variant="body" tone="secondary" align="center">
                {t('newOrder.errors.notLoggedIn')}
              </AppText>
              <Button
                fullWidth={false}
                label={t('profile.login')}
                onPress={() => router.push('/(auth)/email')}
              />
            </View>
          ) : addresses.length === 0 ? (
            <View style={{ alignItems: 'center', gap: space.lg, paddingTop: 40 }}>
              <AppText variant="body" tone="secondary" align="center">
                {t('newOrder.noAddress')}
              </AppText>
              <Button
                fullWidth={false}
                icon={<Ionicons name="add" size={20} color={colors.onPrimary} />}
                label={t('newOrder.addAddress')}
                onPress={() => router.push('/address-form')}
              />
            </View>
          ) : (
            <View style={{ gap: space.md }}>
              {addresses.map((a) => {
                const active = a.id === addressId;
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
          )
        ) : null}

        {/* ---------- Step 3: confirm ---------- */}
        {step === 3 ? (
          <View style={{ gap: space.lg }}>
            <Card>
              <ListItem
                title={service ? (isUrdu ? service.nameUr : service.nameEn) : ''}
                subtitle={t(`newOrder.urgency.${urgency}`)}
                leading={<IconTile icon="construct" tintIndex={service?.categoryId ?? 0} />}
                divider={false}
              />
              {address ? (
                <ListItem
                  title={address.label}
                  subtitle={address.fullAddress}
                  leading={<IconTile icon="location" tintIndex={0} />}
                  divider={false}
                />
              ) : null}
            </Card>

            {fee ? (
              <Card>
                <AppText variant="subtitle">{t('newOrder.feeEstimate')}</AppText>
                <View style={{ height: space.md }} />
                <FeeRow label={t('newOrder.baseFee')} value={money(fee.baseFee)} />
                {fee.zoneCharge > 0 ? <FeeRow label={t('newOrder.zoneCharge')} value={money(fee.zoneCharge)} /> : null}
                {fee.urgencyMultiplierPct > 100 ? (
                  // Incremental surcharge only — urgencySubtotal already contains
                  // base+zone+effort, so subtract them or the lines won't sum.
                  <FeeRow
                    label={t('newOrder.urgencyCharge')}
                    value={money(fee.urgencySubtotal - fee.baseFee - fee.zoneCharge - fee.effortCharge)}
                  />
                ) : null}
                {fee.handlingFee > 0 ? <FeeRow label={t('newOrder.handlingFee')} value={money(fee.handlingFee)} /> : null}
                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: space.md }} />
                <FeeRow label={t('orders.feeTotal')} value={money(fee.serviceFeeTotal)} bold />

                {/* Price-first is the promise; make it tappable so the number
                    never feels like a surprise. */}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowWhy((v) => !v)}
                  hitSlop={8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: space.md }}
                >
                  <Ionicons name="help-circle-outline" size={16} color={colors.primary} />
                  <AppText variant="caption" tone="brand" weight="bold">
                    {t('newOrder.whyPrice')}
                  </AppText>
                  <Ionicons
                    name={showWhy ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={colors.primary}
                  />
                </Pressable>
                {showWhy ? (
                  <AppText variant="caption" tone="secondary" style={{ marginTop: space.sm }}>
                    {t('newOrder.whyPriceBody')}
                  </AppText>
                ) : null}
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
                  <Ionicons name="shield-checkmark" size={16} color={colors.accent} />
                  <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
                    {t('newOrder.estimateFree')}
                  </AppText>
                </View>
              </Card>
            ) : null}

            {error ? (
              <AppText variant="caption" tone="danger">
                {error}
              </AppText>
            ) : null}
          </View>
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
        {step < STEPS - 1 ? (
          <Button label={t('common.continue')} onPress={next} disabled={!canContinue()} />
        ) : (
          <Button
            label={t('newOrder.placeOrder')}
            onPress={() => void place()}
            loading={submitting}
            disabled={!token || !addressId}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function FeeRow({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 }}>
      <AppText variant={bold ? 'subtitle' : 'body'} tone={bold ? 'primary' : 'secondary'}>
        {label}
      </AppText>
      <AppText variant={bold ? 'subtitle' : 'body'} script="latin" tabular>
        {value}
      </AppText>
    </View>
  );
}
