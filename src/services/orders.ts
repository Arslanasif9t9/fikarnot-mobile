import { useMutation, useQuery } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system/legacy';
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
  goodsValue?: number;
  /** What the customer offers to pay (Rs), if anything — the admin sets the
   *  real price and the customer approves it. */
  offer?: number;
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

const IMAGE_MIME: Record<string, string> = {
  png: 'image/png',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

const UPLOAD_ATTEMPTS = 3;

/**
 * Upload one file (a photo or the voice note) and return its server key.
 *
 * On a real phone the old fetch()+FormData multipart upload silently failed:
 * the request never even left the device (login and JSON POSTs worked, but the
 * file upload threw, which surfaced as a bare "no internet"). Server logs
 * confirmed the upload request never arrived. expo-file-system's native
 * uploadAsync streams the file straight from disk through the platform's own
 * HTTP stack, sidestepping React Native's flaky fetch+FormData path. Web keeps
 * the fetch path (uploadAsync is native-only) for the dev preview.
 */
async function uploadFile(
  kind: 'photo' | 'voice',
  uri: string,
  mime: string,
  fallbackExt: string,
  token: string | null | undefined,
): Promise<string> {
  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  let status = 0;
  let body = '';
  let ok = false;

  for (let i = 0; i < UPLOAD_ATTEMPTS; i++) {
    try {
      if (Platform.OS === 'web') {
        const form = new FormData();
        form.append('kind', kind);
        const blob = await fetch(uri).then((r) => r.blob());
        form.append('file', new File([blob], uri.split('/').pop() || `file.${fallbackExt}`, { type: mime }));
        const res = await fetch(`${API_BASE}/api/mobile/uploads`, {
          method: 'POST',
          headers: authHeaders,
          body: form,
        });
        status = res.status;
        body = await res.text();
      } else {
        const res = await FileSystem.uploadAsync(`${API_BASE}/api/mobile/uploads`, uri, {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'file',
          mimeType: mime,
          parameters: { kind },
          headers: authHeaders,
        });
        status = res.status;
        body = res.body;
      }
      ok = true;
      break;
    } catch {
      // Transient drop on weak mobile data — back off and retry.
      if (i < UPLOAD_ATTEMPTS - 1) {
        await new Promise((r) => setTimeout(r, 900 * (i + 1)));
      }
    }
  }
  if (!ok) throw new ApiError(0, 'network', 'Upload failed');
  if (status === 401) void useAuth.getState().logout();

  let data: { ok?: boolean; error?: string; key?: string } = {};
  try {
    data = JSON.parse(body || '{}');
  } catch {
    /* non-JSON body (e.g. a platform 413 page) — handled by the status below */
  }
  if (status < 200 || status >= 300 || !data.ok || !data.key) {
    const code = data.error ?? (status === 413 ? 'uploadTooLarge' : `http_${status}`);
    throw new ApiError(status, code);
  }
  return data.key;
}

export async function createOrder(input: CreateOrderInput) {
  const token = useAuth.getState().token;

  // 1) Upload the media first — one small request each (see uploadFile).
  const photoKeys: string[] = [];
  for (const uri of input.photoUris ?? []) {
    const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg';
    photoKeys.push(await uploadFile('photo', uri, IMAGE_MIME[ext] ?? 'image/jpeg', 'jpg', token));
  }
  let voiceKey: string | null = null;
  if (input.voiceUri) {
    const ext = input.voiceUri.split('.').pop()?.toLowerCase() ?? 'm4a';
    voiceKey = await uploadFile('voice', input.voiceUri, AUDIO_MIME[ext] ?? 'audio/m4a', 'm4a', token);
  }

  // 2) Create the order from the keys — a tiny JSON body that cannot trip the
  //    413 limit no matter how many photos were attached.
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/mobile/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        serviceId: input.serviceId,
        addressId: input.addressId,
        goodsValue: input.goodsValue,
        customerOffer: input.offer,
        description: input.description,
        photoKeys,
        voiceKey,
      }),
    });
  } catch {
    throw new ApiError(0, 'network', 'Network request failed');
  }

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
    const code = data.error ?? `http_${res.status}`;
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
