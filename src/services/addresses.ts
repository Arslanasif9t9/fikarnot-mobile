import { useMutation, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api';
import { queryClient } from '@/lib/query';
import { useAuth } from '@/stores/auth';

export type Address = {
  id: string;
  label: string;
  fullAddress: string;
  area: string | null;
  zoneId: number | null;
  isDefault: boolean;
};

export type AddressInput = {
  label: string;
  fullAddress: string;
  area?: string;
  zoneId?: number;
  isDefault?: boolean;
};

export function useAddresses() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: ['addresses'],
    queryFn: () => api<{ ok: true; addresses: Address[] }>('/addresses'),
    enabled: !!token,
    staleTime: 60_000,
  });
}

const invalidate = () => queryClient.invalidateQueries({ queryKey: ['addresses'] });

export function useSaveAddress() {
  return useMutation({
    mutationFn: ({ id, ...input }: AddressInput & { id?: string }) =>
      id
        ? api(`/addresses/${id}`, { method: 'PATCH', body: input })
        : api('/addresses', { method: 'POST', body: input }),
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteAddress() {
  return useMutation({
    mutationFn: (id: string) => api(`/addresses/${id}`, { method: 'DELETE' }),
    onSuccess: () => void invalidate(),
  });
}
