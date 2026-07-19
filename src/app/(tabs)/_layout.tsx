import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fontFamilies, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type IconName = keyof typeof Ionicons.glyphMap;

function TabIcon({ focused, active, inactive, pillColor, color }: {
  focused: boolean;
  active: IconName;
  inactive: IconName;
  pillColor: string;
  color: ColorValue;
}) {
  return (
    <View
      style={{
        width: 56,
        height: 32,
        borderRadius: radius.pill,
        backgroundColor: focused ? pillColor : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={focused ? active : inactive} size={24} color={color} />
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isUrdu = i18n.language === 'ur';

  // Urdu floor is 13px Naskh w600; Latin micro 11 w700.
  const labelStyle = isUrdu
    ? { fontFamily: fontFamilies.urdu.semiBold, fontSize: 13 }
    : { fontFamily: fontFamilies.latin.bold, fontSize: 11, letterSpacing: 0.5 };

  const screen = (active: IconName, inactive: IconName) => ({
    tabBarIcon: ({ focused, color }: { focused: boolean; color: ColorValue }) => (
      <TabIcon focused={focused} active={active} inactive={inactive} pillColor={colors.primarySoft} color={color} />
    ),
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        // Spec "h64 + safe-area": a numeric height suppresses the built-in
        // inset math, so add insets.bottom ourselves (and keep the bar's
        // bottom padding equal to it so labels never sit under gesture bars).
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: labelStyle,
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home'), ...screen('home', 'home-outline') }} />
      <Tabs.Screen name="orders" options={{ title: t('tabs.orders'), ...screen('receipt', 'receipt-outline') }} />
      <Tabs.Screen
        name="notifications"
        options={{ title: t('tabs.notifications'), ...screen('notifications', 'notifications-outline') }}
      />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile'), ...screen('person', 'person-outline') }} />
    </Tabs>
  );
}
