import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { ListItem } from '@/components/ui/ListItem';
import { Screen } from '@/components/ui/Screen';
import { applyLanguage, type AppLanguage } from '@/lib/i18n';
import { logout } from '@/services/auth';
import { space } from '@/theme/tokens';
import { THEME_SWITCHING_ENABLED, useTheme } from '@/theme/useTheme';
import { useAuth } from '@/stores/auth';
import { useSettings, type ThemePref } from '@/stores/settings';

const THEME_ORDER: ThemePref[] = ['system', 'light', 'dark'];

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const { language, themePref, setLanguage, setThemePref } = useSettings();
  const isUrdu = i18n.language === 'ur';

  const themeLabel =
    themePref === 'system' ? t('profile.themeSystem') : themePref === 'light' ? t('profile.themeLight') : t('profile.themeDark');

  // Direct toggle — no Alert (react-native-web's Alert is an empty stub, and
  // a reversible switch doesn't need a confirm step anyway).
  const switchLanguage = () => {
    const next: AppLanguage = language === 'ur' ? 'en' : 'ur';
    setLanguage(next);
    void applyLanguage(next);
  };

  const cycleTheme = () => {
    const next = THEME_ORDER[(THEME_ORDER.indexOf(themePref) + 1) % THEME_ORDER.length];
    setThemePref(next);
  };

  return (
    <Screen>
      <AppText variant="title" accessibilityRole="header">
        {t('profile.title')}
      </AppText>
      <View style={{ height: space.lg }} />

      {/* Identity card */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="person" size={26} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="subtitle">{user?.name ?? t('profile.guest')}</AppText>
            {user?.phone ? (
              <AppText variant="caption" tone="secondary" script="latin" tabular>
                {user.phone}
              </AppText>
            ) : null}
          </View>
        </View>
      </Card>

      <View style={{ height: space.section }} />

      {/* Settings */}
      <AppText variant="subtitle">{t('profile.settings')}</AppText>
      <View style={{ height: space.sm }} />
      <Card style={{ paddingVertical: 0 }}>
        <ListItem
          title={t('profile.language')}
          subtitle={isUrdu ? 'اردو' : 'English'}
          leading={<IconTile icon="language" tintIndex={4} />}
          onPress={switchLanguage}
        />
        {/* Theme row is hidden until dark mode ships — see
            THEME_SWITCHING_ENABLED in @/theme/useTheme. */}
        {THEME_SWITCHING_ENABLED ? (
          <ListItem
            title={t('profile.theme')}
            subtitle={themeLabel}
            leading={<IconTile icon="contrast" tintIndex={2} />}
            onPress={cycleTheme}
          />
        ) : null}
        <ListItem
          title={t('profile.addresses')}
          leading={<IconTile icon="location" tintIndex={0} />}
          onPress={() => (user ? router.push('/addresses') : router.push('/(auth)/email'))}
        />
        <ListItem
          title={t('settings.title')}
          subtitle={t('settings.subtitle')}
          leading={<IconTile icon="settings" tintIndex={2} />}
          onPress={() => router.push('/settings')}
          divider={false}
        />
      </Card>

      <View style={{ height: space.section }} />

      {user ? (
        <Button
          variant="destructive"
          label={t('profile.logout')}
          onPress={() => void logout()}
        />
      ) : (
        <Button label={t('profile.login')} onPress={() => router.push('/(auth)/email')} />
      )}
    </Screen>
  );
}
