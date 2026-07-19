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

export type ContentResponse = { ok: true; blocks: ContentBlock[] };

export function useContent() {
  return useQuery({
    queryKey: ['content'],
    queryFn: () => api<ContentResponse>('/content', { anonymous: true }),
    staleTime: 60 * 60 * 1000,
  });
}
