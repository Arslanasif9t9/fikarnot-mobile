import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { ListItem } from '@/components/ui/ListItem';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { applyLanguage, type AppLanguage } from '@/lib/i18n';
import { shareText } from '@/lib/share';
import { useAppInfo, useContent } from '@/services/appInfo';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';
import { useSettings } from '@/stores/settings';

const APP_VERSION = '1.0.0';

/** One tappable link in the developer credit. */
function CreditLink({ icon, label, url }: { icon: 'logo-linkedin' | 'briefcase' | 'globe' | 'mail'; label: string; url: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => void Linking.openURL(url)}
      hitSlop={6}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.sm,
        minHeight: 48,
        paddingHorizontal: space.md,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.surfaceAlt : colors.surface,
      })}
    >
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText variant="caption" weight="semiBold" script="latin">
        {label}
      </AppText>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const { language, setLanguage } = useSettings();
  const appInfo = useAppInfo();
  const content = useContent();
  const isUrdu = i18n.language === 'ur';

  const developer = appInfo.data?.developer ?? null;
  const service = appInfo.data?.service;

  // Legal/help pages come from the admin panel, so the list is whatever the
  // owner has published rather than a hardcoded set.
  const pages = content.data?.blocks ?? [];

  const switchLanguage = () => {
    const next: AppLanguage = language === 'ur' ? 'en' : 'ur';
    setLanguage(next);
    void applyLanguage(next);
  };

  return (
    <Screen>
      <ScreenHeader title={t('settings.title')} />

      <AppText variant="subtitle">{t('settings.appSection')}</AppText>
      <View style={{ height: space.sm }} />
      <Card style={{ paddingVertical: 0 }}>
        <ListItem
          title={t('profile.language')}
          subtitle={isUrdu ? 'اردو' : 'English'}
          leading={<IconTile icon="language" tintIndex={4} />}
          onPress={switchLanguage}
        />
        {user ? (
          <ListItem
            title={t('settings.changePassword')}
            leading={<IconTile icon="lock-closed" tintIndex={0} />}
            onPress={() => router.push('/change-password')}
          />
        ) : null}
        <ListItem
          title={t('profile.addresses')}
          leading={<IconTile icon="location" tintIndex={2} />}
          onPress={() => (user ? router.push('/addresses') : router.push('/(auth)/email'))}
        />
        <ListItem
          title={t('share.invite')}
          subtitle={t('share.inviteSubtitle')}
          leading={<IconTile icon="share-social" tintIndex={1} />}
          onPress={() =>
            void shareText(
              t('share.inviteMessage', { url: developer?.websiteUrl || 'https://fikarnot.vercel.app' }),
            )
          }
          divider={false}
        />
      </Card>

      {service ? (
        <>
          <View style={{ height: space.section }} />
          <Card variant="trust">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
              <AppText variant="body" style={{ flex: 1, fontSize: 14 }}>
                {t('settings.serviceHours', {
                  start: service.hoursStart,
                  end: service.hoursEnd,
                })}
              </AppText>
            </View>
          </Card>
        </>
      ) : null}

      {pages.length ? (
        <>
          <View style={{ height: space.section }} />
          <AppText variant="subtitle">{t('settings.legalSection')}</AppText>
          <View style={{ height: space.sm }} />
          <Card style={{ paddingVertical: 0 }}>
            {pages.map((p, i) => (
              <ListItem
                key={p.key}
                title={isUrdu ? p.titleUr : p.titleEn}
                leading={<IconTile icon="document-text" tintIndex={i % 6} />}
                onPress={() =>
                  router.push({ pathname: '/page/[key]', params: { key: p.key } })
                }
                divider={i < pages.length - 1}
              />
            ))}
          </Card>
        </>
      ) : null}

      {developer ? (
        <>
          <View style={{ height: space.section }} />
          <AppText variant="subtitle">{t('settings.developerSection')}</AppText>
          <View style={{ height: space.sm }} />
          <Card>
            <AppText variant="subtitle" script="latin">
              {developer.name}
            </AppText>
            {developer.tagline ? (
              <>
                <View style={{ height: 4 }} />
                <AppText variant="caption" tone="secondary">
                  {developer.tagline}
                </AppText>
              </>
            ) : null}
            <View style={{ height: space.md }} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {developer.linkedinUrl ? (
                <CreditLink icon="logo-linkedin" label="LinkedIn" url={developer.linkedinUrl} />
              ) : null}
              {developer.portfolioUrl ? (
                <CreditLink icon="briefcase" label={t('settings.portfolio')} url={developer.portfolioUrl} />
              ) : null}
              {developer.websiteUrl ? (
                <CreditLink icon="globe" label={t('settings.website')} url={developer.websiteUrl} />
              ) : null}
              {developer.email ? (
                <CreditLink icon="mail" label={t('settings.contact')} url={`mailto:${developer.email}`} />
              ) : null}
            </View>
          </Card>
        </>
      ) : null}

      <View style={{ height: space.section }} />
      <AppText variant="caption" tone="secondary" align="center">
        {t('settings.version', { version: APP_VERSION })}
      </AppText>
      <View style={{ height: space.xl }} />
    </Screen>
  );
}
