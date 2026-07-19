import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { I18nManager, Linking, Pressable, ScrollView, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { API_BASE } from '@/lib/api';
import type { Banner } from '@/services/appInfo';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const CARD_WIDTH = 280;

/**
 * Admin-published promos on the home screen.
 *
 * This is the owner's only lever for saying something to every customer
 * without shipping a release — an offer, a new service, a holiday notice.
 * Nothing renders when there are no active banners, so the home screen is
 * never padded with an empty shelf.
 */
export function PromoStrip({ banners }: { banners: Banner[] }) {
  const { colors, tints } = useTheme();
  const { i18n } = useTranslation();
  const router = useRouter();
  const isUrdu = i18n.language === 'ur';

  if (!banners.length) return null;

  const open = (link: string | null) => {
    if (!link) return;
    // Admin can point a banner at an in-app route ("/new-order") or at a full
    // URL; anything else is ignored rather than guessed at.
    if (link.startsWith('/')) {
      router.push(link as never);
      return;
    }
    if (/^https?:\/\//i.test(link)) void Linking.openURL(link);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: space.md, paddingEnd: space.gutter }}
      // The strip is edge-to-edge while the screen has a gutter.
      style={{ marginHorizontal: -space.gutter, paddingHorizontal: space.gutter }}
    >
      {banners.map((b, i) => {
        const tint = tints[i % tints.length];
        const title = isUrdu ? b.titleUr : b.titleEn;
        const body = isUrdu ? b.bodyUr : b.bodyEn;
        return (
          <Pressable
            key={b.id}
            accessibilityRole={b.link ? 'button' : 'summary'}
            accessibilityLabel={title}
            disabled={!b.link}
            onPress={() => open(b.link)}
            style={({ pressed }) => ({
              width: CARD_WIDTH,
              borderRadius: radius.lg,
              overflow: 'hidden',
              backgroundColor: pressed ? colors.surfaceAlt : tint.bg,
              borderWidth: 1,
              borderColor: colors.border,
            })}
          >
            {b.imageUrl ? (
              <Image
                source={{
                  uri: b.imageUrl.startsWith('http')
                    ? b.imageUrl
                    : `${API_BASE}${b.imageUrl}`,
                }}
                style={{ width: '100%', height: 110 }}
                contentFit="cover"
                transition={150}
              />
            ) : null}
            <View style={{ padding: space.lg, gap: 4 }}>
              <AppText variant="subtitle" numberOfLines={1} style={{ color: tint.fg }}>
                {title}
              </AppText>
              {body ? (
                <AppText variant="caption" tone="secondary" numberOfLines={2}>
                  {body}
                </AppText>
              ) : null}
              {b.link ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    marginTop: 4,
                  }}
                >
                  <AppText variant="caption" weight="bold" style={{ color: tint.fg }}>
                    {isUrdu ? 'دیکھیں' : 'See more'}
                  </AppText>
                  {/* Glyphs never auto-mirror — direction is picked by hand,
                      from I18nManager (not the language) like everywhere else. */}
                  <Ionicons
                    name={I18nManager.isRTL ? 'chevron-back' : 'chevron-forward'}
                    size={14}
                    color={tint.fg}
                  />
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
