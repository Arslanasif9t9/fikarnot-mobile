import { useMutation, useQuery } from '@tanstack/react-query';
import { Platform } from 'react-native';

import { API_BASE, ApiError, api } from '@/lib/api';
import type { FeeBreakdown } from '@/lib/pricing';
import { queryClient } from '@/lib/query';
import { useAuth } from '@/stores/auth';

export type OrderListItem = {
  id: string;
  orderNo: string;
  status: string;
  urgencyKey: string;
  needsApproval: boolean;
  createdAt: string;
  service: { id: number; nameEn: string; nameUr: string; categoryId: number };
  serviceFeeTotal: number | null;
  finalActualCost: number | null;
};

export type OrderDetail = {
  id: string;
  orderNo: string;
  status: string;
  urgencyKey: string;
  needsApproval: boolean;
  description: string | null;
  createdAt: string;
  scheduledAt: string | null;
  service: { id: number; nameEn: string; nameUr: string; categoryId: number };
  address: { label: string; fullAddress: string; area: string | null } | null;
  photoUrls: string[];
  voiceNoteUrl: string | null;
  pricing: {
    serviceFeeTotal: number;
    goodsValue: number | null;
    finalActualCost: number | null;
    estimatedActualMin: number | null;
    estimatedActualMax: number | null;
    breakdown: FeeBreakdown | null;
  } | null;
  timeline: { fromStatus: string | null; toStatus: string; note: string | null; createdAt: string }[];
  approvals: { id: string; type: string; quotedAmount: number; note: string | null; status: string; createdAt: string }[];
  payments: { direction: string; method: string; amount: number; isAdvance: boolean; createdAt: string }[];
  staff: { id: string; name: string; phone: string } | null;
  rating: { stars: number; comment: string | null } | null;
  canRate: boolean;
};

export function useOrders() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => api<{ ok: true; orders: OrderListItem[] }>('/orders'),
    enabled: !!token,
    staleTime: 30_000,
  });
}

export function useOrderDetail(id: string | undefined) {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => api<{ ok: true; order: OrderDetail }>(`/orders/${id}`),
    enabled: !!token && !!id,
    staleTime: 15_000,
  });
}

export type CreateOrderInput = {
  serviceId: number;
  addressId: string;
  urgencyKey: 'standard' | 'express' | 'emergency';
  goodsValue?: number;
  description?: string;
  /** Local file URI from expo-audio (native only). */
  voiceUri?: string | null;
  /** Local image URIs from expo-image-picker. */
  photoUris?: string[];
};

/** RN FormData file part — {uri, name, type} is the native contract. */
const AUDIO_MIME: Record<string, string> = {
  m4a: 'audio/m4a',
  mp4: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  webm: 'audio/webm',
  ogg: 'audio/ogg',
  '3gp': 'audio/3gpp',
};

/**
 * Append a local file to a FormData part. Native RN accepts the {uri,name,type}
 * shape directly; the browser (Expo web preview + E2E) needs a real Blob, or
 * the part serializes to "[object Object]" and the server drops it.
 */
async function appendFile(form: FormData, field: string, uri: string, mime: string, fallbackExt: string) {
  const name = uri.split('/').pop() || `file.${fallbackExt}`;
  if (Platform.OS === 'web') {
    const blob = await fetch(uri).then((r) => r.blob());
    form.append(field, new File([blob], name, { type: mime }));
  } else {
    form.append(field, { uri, name, type: mime } as unknown as Blob);
  }
}

export async function createOrder(input: CreateOrderInput) {
  const form = new FormData();
  form.append('serviceId', String(input.serviceId));
  form.append('addressId', input.addressId);
  form.append('urgencyKey', input.urgencyKey);
  if (input.goodsValue != null) form.append('goodsValue', String(input.goodsValue));
  if (input.description) form.append('description', input.description);
  if (input.voiceUri) {
    const ext = input.voiceUri.split('.').pop()?.toLowerCase() ?? 'm4a';
    await appendFile(form, 'voice', input.voiceUri, AUDIO_MIME[ext] ?? 'audio/m4a', 'm4a');
  }
  for (const uri of input.photoUris ?? []) {
    const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg';
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    await appendFile(form, 'photos', uri, mime, 'jpg');
  }

  const token = useAuth.getState().token;
  const res = await fetch(`${API_BASE}/api/mobile/orders`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });

  // Mirror the api() client's 401 handling — a dead token must drop the session.
  if (res.status === 401) void useAuth.getState().logout();

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    orderId?: string;
    orderNo?: string;
    total?: number;
  };
  if (!res.ok || !data.ok) {
    // 413 comes from the platform, not from us: Vercel refuses a request body
    // over ~4.5MB before the route runs, so the reply is an HTML page with no
    // error code and the screen could only say "something went wrong".
    const code = data.error ?? (res.status === 413 ? 'uploadTooLarge' : `http_${res.status}`);
    throw new ApiError(res.status, code);
  }
  await queryClient.invalidateQueries({ queryKey: ['orders'] });
  return data as { ok: true; orderId: string; orderNo: string; total: number };
}

export function useCancelOrder() {
  return useMutation({
    mutationFn: (orderId: string) =>
      api(`/orders/${orderId}/cancel`, { method: 'POST', body: {} }),
    onSuccess: (_d, orderId) => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
    },
  });
}

export function useRespondApproval(orderId: string) {
  return useMutation({
    mutationFn: (input: { approvalId: string; decision: 'approved' | 'rejected' }) =>
      api(`/orders/${orderId}/approval`, { method: 'POST', body: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useSubmitRating(orderId: string) {
  return useMutation({
    mutationFn: (input: { stars: number; comment?: string }) =>
      api(`/orders/${orderId}/rating`, { method: 'POST', body: input }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
    },
  });
}

/** Bearer-authenticated file URL is not possible in <Image>/player src — fetch as blob? No: the RN Image can send headers via source {uri, headers}. */
export function privateFileSource(key: string) {
  const token = useAuth.getState().token;
  return {
    uri: `${API_BASE}/api/files/${key}`,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
}
