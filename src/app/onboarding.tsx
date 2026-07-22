import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { BrandMark } from '@/components/BrandMark';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/FadeIn';
import { Screen } from '@/components/ui/Screen';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { useSettings } from '@/stores/settings';

type Slide = { icon: keyof typeof Ionicons.glyphMap; key: string };

const SLIDES: Slide[] = [
  { icon: 'pricetag', key: 'price' },
  { icon: 'gift', key: 'offer' },
  { icon: 'shield-checkmark', key: 'trust' },
];

// First-launch welcome. Three slides that say, in order, the three things that
// make FikarNot worth trusting: the price comes first, you can just talk, and a
// vetted person shows up. Shown once — a flag in settings gates it.
export default function OnboardingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const setOnboarded = useSettings((s) => s.setOnboarded);
  const [step, setStep] = useState(0);

  const last = step === SLIDES.length - 1;
  const slide = SLIDES[step];

  const finish = () => {
    setOnboarded();
    router.replace('/(tabs)');
  };
  const next = () => (last ? finish() : setStep((s) => s + 1));

  return (
    <Screen scroll={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <BrandMark size={26} />
        {!last ? (
          <Button variant="ghost" fullWidth={false} label={t('onboarding.skip')} onPress={finish} />
        ) : (
          <View style={{ width: 1 }} />
        )}
      </View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl }}>
        {/* key on step so the icon + copy re-animate on every slide change */}
        <FadeIn key={`icon-${step}`}>
          <View
            style={{
              width: 132,
              height: 132,
              borderRadius: 66,
              backgroundColor: colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={slide.icon} size={60} color={colors.primary} />
          </View>
        </FadeIn>
        <FadeIn key={`text-${step}`} delay={80}>
          <View style={{ alignItems: 'center', gap: space.md, paddingHorizontal: space.lg }}>
            <AppText variant="title" align="center">
              {t(`onboarding.${slide.key}.title`)}
            </AppText>
            <AppText variant="body" tone="secondary" align="center" style={{ maxWidth: 320 }}>
              {t(`onboarding.${slide.key}.body`)}
            </AppText>
          </View>
        </FadeIn>
      </View>

      {/* progress dots */}
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: space.xl }}>
        {SLIDES.map((s, i) => (
          <View
            key={s.key}
            style={{
              width: i === step ? 22 : 8,
              height: 8,
              borderRadius: radius.pill,
              backgroundColor: i === step ? colors.primary : colors.border,
            }}
          />
        ))}
      </View>

      <Button label={t(last ? 'onboarding.start' : 'common.continue')} onPress={next} />
    </Screen>
  );
}
