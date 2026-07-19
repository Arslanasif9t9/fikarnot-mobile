import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { ApiError } from '@/lib/api';
import { useCatalog } from '@/services/catalog';
import { useAddresses, useSaveAddress } from '@/services/addresses';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function AddressFormScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isUrdu = i18n.language === 'ur';

  const { data: addressData } = useAddresses();
  const { data: catalog } = useCatalog();
  const zones = catalog?.zones ?? [];
  const existing = useMemo(
    () => addressData?.addresses.find((a) => a.id === id),
    [addressData, id],
  );

  const [label, setLabel] = useState(existing?.label ?? '');
  const [fullAddress, setFullAddress] = useState(existing?.fullAddress ?? '');
  const [area, setArea] = useState(existing?.area ?? '');
  const [zoneId, setZoneId] = useState<number | null>(existing?.zoneId ?? null);
  const [isDefault, setIsDefault] = useState(existing?.isDefault ?? false);
  const [error, setError] = useState<string | null>(null);

  const save = useSaveAddress();

  const submit = async () => {
    if (label.trim().length < 1 || fullAddress.trim().length < 5) {
      setError(t('newOrder.errors.invalidAddress'));
      return;
    }
    setError(null);
    try {
      await save.mutateAsync({
        id: id || undefined,
        label: label.trim(),
        fullAddress: fullAddress.trim(),
        area: area.trim() || undefined,
        zoneId: zoneId ?? undefined,
        isDefault,
      });
      router.back();
    } catch (e) {
      const key = e instanceof ApiError ? e.code : 'errorGeneric';
      setError(t(`newOrder.errors.${key}`, t('auth.errors.errorGeneric')));
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen bottomInset={80}>
        <ScreenHeader title={id ? t('addresses.edit') : t('addresses.add')} />

        <View style={{ gap: space.lg }}>
          <Input label={t('addresses.labelField')} value={label} onChangeText={setLabel} />
          <Input
            label={t('addresses.fullAddressField')}
            value={fullAddress}
            onChangeText={setFullAddress}
            multilineArea
          />
          <Input label={t('addresses.areaField')} value={area} onChangeText={setArea} />

          {zones.length > 0 ? (
            <View style={{ gap: space.sm }}>
              <AppText variant="caption">{t('addresses.zoneField')}</AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {zones.map((z) => {
                  const active = z.id === zoneId;
                  return (
                    <Pressable
                      key={z.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      onPress={() => setZoneId(active ? null : z.id)}
                      style={{
                        paddingHorizontal: space.lg,
                        height: 40,
                        borderRadius: radius.pill,
                        borderWidth: 1.5,
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        justifyContent: 'center',
                      }}
                    >
                      <AppText
                        variant="caption"
                        style={{ color: active ? colors.onPrimarySoft : colors.textPrimary }}
                      >
                        {isUrdu ? z.nameUr : z.nameEn}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isDefault }}
            onPress={() => setIsDefault((v) => !v)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                borderWidth: 2,
                borderColor: isDefault ? colors.primary : colors.border,
                backgroundColor: isDefault ? colors.primary : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isDefault ? <View style={{ width: 10, height: 10, backgroundColor: colors.onPrimary, borderRadius: 2 }} /> : null}
            </View>
            <AppText variant="body">{t('addresses.makeDefault')}</AppText>
          </Pressable>

          {error ? (
            <AppText variant="caption" tone="danger">
              {error}
            </AppText>
          ) : null}
        </View>

        <View style={{ height: space.section }} />
        <Button label={t('common.save')} onPress={() => void submit()} loading={save.isPending} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
