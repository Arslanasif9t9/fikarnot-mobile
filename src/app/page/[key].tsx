import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { useContent } from '@/services/appInfo';
import { space } from '@/theme/tokens';

/**
 * Renders one admin-published page (privacy policy, terms, help).
 *
 * The body is plain text edited in /admin/content, so it is shown as
 * paragraphs rather than parsed as markup — the owner types prose, and
 * rendering arbitrary HTML from a text box would be a needless risk.
 */
export default function ContentPageScreen() {
  const { t, i18n } = useTranslation();
  const { key } = useLocalSearchParams<{ key: string }>();
  const content = useContent();
  const isUrdu = i18n.language === 'ur';

  const block = content.data?.blocks.find((b) => b.key === key);
  const paragraphs = (isUrdu ? block?.bodyUr : block?.bodyEn)
    ?.split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (content.isLoading) {
    return (
      <Screen>
        <ScreenHeader title="" />
        <Skeleton height={28} width="60%" />
        <View style={{ height: space.lg }} />
        <Skeleton height={14} />
        <View style={{ height: space.sm }} />
        <Skeleton height={14} />
        <View style={{ height: space.sm }} />
        <Skeleton height={14} width="80%" />
      </Screen>
    );
  }

  if (content.isError || !block) {
    return (
      <Screen>
        <ScreenHeader title={t('settings.legalSection')} />
        <EmptyState
          icon="document-text-outline"
          title={t('content.missingTitle')}
          subtitle={t('content.missingBody')}
          actionLabel={content.isError ? t('common.retry') : undefined}
          onAction={content.isError ? () => void content.refetch() : undefined}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title={isUrdu ? block.titleUr : block.titleEn} />
      {paragraphs?.map((p, i) => (
        <View key={i}>
          <AppText variant="body">{p}</AppText>
          <View style={{ height: space.lg }} />
        </View>
      ))}
      <View style={{ height: space.sm }} />
      <AppText variant="caption" tone="secondary">
        {t('content.updatedAt', {
          date: new Date(block.updatedAt).toLocaleDateString(isUrdu ? 'ur-PK' : 'en-GB'),
        })}
      </AppText>
      <View style={{ height: space.xl }} />
    </Screen>
  );
}
