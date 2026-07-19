import { useMutation, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/query';
import { useAuth } from '@/stores/auth';

export type AppNotification = {
  id: string;
  type: string;
  titleEn: string;
  titleUr: string;
  bodyEn: string;
  bodyUr: string;
  orderId: string | null;
  readAt: string | null;
  createdAt: string;
};

export function useNotifications() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['notifications'],
    queryFn: () => api<{ ok: true; notifications: AppNotification[] }>('/notifications'),
    enabled: !!token,
    staleTime: 30_000,
  });
}

export function useUnreadCount() {
  const { data } = useNotifications();
  return data?.notifications.filter((n) => !n.readAt).length ?? 0;
}

export function useMarkAllRead() {
  return useMutation({
    mutationFn: () => api('/notifications/read-all', { method: 'POST', body: {} }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}
