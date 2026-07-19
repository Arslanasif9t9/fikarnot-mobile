import { useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { PricingConfigBundle } from '@/lib/pricing';

export type CatalogService = {
  id: number;
  categoryId: number;
  nameEn: string;
  nameUr: string;
  baseIncludedMinutes: number;
  requiresPrescription: boolean;
  hasGoodsValue: boolean;
};

export type CatalogCategory = {
  id: number;
  icon: string | null;
  nameEn: string;
  nameUr: string;
  descriptionEn: string | null;
  descriptionUr: string | null;
  requiresApproval: boolean;
  services: CatalogService[];
};

export type Zone = { id: number; nameEn: string; nameUr: string };

export type CatalogResponse = {
  ok: true;
  categories: CatalogCategory[];
  config: PricingConfigBundle | null;
  zones: Zone[];
  ops: {
    maintenanceMode: boolean;
    codCapFirstTimer: number;
    serviceHoursStart: string;
    serviceHoursEnd: string;
  } | null;
};

export function useCatalog() {
  return useQuery({
    queryKey: ['catalog'],
    queryFn: () => api<CatalogResponse>('/catalog', { anonymous: true }),
    staleTime: 5 * 60 * 1000,
  });
}

/** Ionicons name per category icon key (DB `icon` field or name heuristics). */
export function categoryIcon(cat: CatalogCategory): string {
  const key = `${cat.icon ?? ''} ${cat.nameEn}`.toLowerCase();
  if (/plumb|water|ٹونٹی/.test(key)) return 'water';
  if (/elect|بجلی/.test(key)) return 'flash';
  if (/clean|صفائی/.test(key)) return 'sparkles';
  if (/carpen|wood|بڑھئی/.test(key)) return 'hammer';
  if (/errand|grocery|سودا|bazar|بازار/.test(key)) return 'bicycle';
  if (/paint|پینٹ/.test(key)) return 'color-palette';
  if (/repair|مرمت|appliance/.test(key)) return 'build';
  if (/medic|دوا|pharma/.test(key)) return 'medkit';
  return 'construct';
}
