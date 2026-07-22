import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';

export type DeveloperCredit = {
  name: string;
  tagline: string;
  linkedinUrl: string;
  portfolioUrl: string;
  websiteUrl: string;
  email: string;
};

export type AppInfoResponse = {
  ok: true;
  /** null when the owner has switched the credit off in the admin panel. */
  developer: DeveloperCredit | null;
  service: { hoursStart: string; hoursEnd: string; maintenanceMode: boolean };
  /** Social proof: number of finished tasks (raw; the app rounds it down). */
  completedCount?: number;
};

export function useAppInfo() {
  return useQuery({
    queryKey: ['app-info'],
    queryFn: () => api<AppInfoResponse>('/app-info', { anonymous: true }),
    // Owner-edited settings, not live data — an hour-old copy is fine and
    // keeps the Settings screen instant.
    staleTime: 60 * 60 * 1000,
  });
}

export type ContentBlock = {
  key: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  updatedAt: string;
};

export type Banner = {
  id: number;
  titleEn: string;
  titleUr: string;
  bodyEn: string | null;
  bodyUr: string | null;
  imageUrl: string | null;
  /** In-app route or an external URL; null means the banner is not tappable. */
  link: string | null;
};

export type ContentResponse = { ok: true; blocks: ContentBlock[]; banners: Banner[] };

export function useContent() {
  return useQuery({
    queryKey: ['content'],
    queryFn: () => api<ContentResponse>('/content', { anonymous: true }),
    staleTime: 60 * 60 * 1000,
  });
}
