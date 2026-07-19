import NetInfo from '@react-native-community/netinfo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Thin top banner shown while the device is offline. */
export function OfflineBanner() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    // Web has no NetInfo events worth trusting in the preview — skip.
    if (Platform.OS === 'web') return;
    const unsub = NetInfo.addEventListener((state) => {
      setOffline(state.isConnected === false);
    });
    return () => unsub();
  }, []);

  if (!offline) return null;

  return (
    <View
      style={{
        paddingTop: insets.top + 6,
        paddingBottom: 8,
        paddingHorizontal: space.gutter,
        backgroundColor: colors.warning,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: space.sm,
      }}
    >
      <Ionicons name="cloud-offline" size={16} color="#FFFFFF" />
      <AppText variant="caption" style={{ color: '#FFFFFF' }}>
        {t('common.offline')}
      </AppText>
    </View>
  );
}
