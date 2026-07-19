import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusChip } from '@/components/ui/StatusChip';
import { useAddresses, useDeleteAddress, type Address } from '@/services/addresses';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function AddressesScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const { data, isLoading } = useAddresses();
  const del = useDeleteAddress();
  const addresses = data?.addresses ?? [];

  const confirmDelete = (a: Address) => {
    const run = () => del.mutate(a.id);
    if (Platform.OS === 'web') {
      run();
      return;
    }
    Alert.alert(a.label, t('addresses.delete'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('addresses.delete'), style: 'destructive', onPress: run },
    ]);
  };

  return (
    <Screen bottomInset={80}>
      <ScreenHeader title={t('addresses.title')} />

      {isLoading ? (
        <View style={{ gap: space.md }}>
          <Skeleton height={90} />
          <Skeleton height={90} />
        </View>
      ) : addresses.length === 0 ? (
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: 80 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: colors.surfaceAlt,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="location-outline" size={32} color={colors.textSecondary} />
          </View>
          <AppText variant="subtitle">{t('addresses.empty')}</AppText>
        </View>
      ) : (
        <View style={{ gap: space.md }}>
          {addresses.map((a) => (
            <Card key={a.id}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radius.md,
                    backgroundColor: colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="location" size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <AppText variant="subtitle">{a.label}</AppText>
                    {a.isDefault ? <StatusChip kind="completed" label={t('addresses.default')} dot={false} /> : null}
                  </View>
                  <AppText variant="caption" tone="secondary">
                    {a.fullAddress}
                    {a.area ? ` · ${a.area}` : ''}
                  </AppText>
                  <View style={{ flexDirection: 'row', gap: space.lg, marginTop: 6 }}>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={12}
                      onPress={() => router.push({ pathname: '/address-form', params: { id: a.id } })}
                    >
                      <AppText variant="caption" style={{ color: colors.primary }}>
                        {t('addresses.edit')}
                      </AppText>
                    </Pressable>
                    <Pressable accessibilityRole="button" hitSlop={12} onPress={() => confirmDelete(a)}>
                      <AppText variant="caption" tone="danger">
                        {t('addresses.delete')}
                      </AppText>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ height: space.section }} />
      <Button
        icon={<Ionicons name="add" size={20} color={colors.onPrimary} />}
        label={t('addresses.add')}
        onPress={() => router.push('/address-form')}
      />
    </Screen>
  );
}
