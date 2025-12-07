import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Month } from '@/types';
import { monthsApi, StoredMonth } from '@/api/db';

const convertStoredMonth = (stored: StoredMonth): Month => ({
  id: stored.id,
  name: stored.name,
  year: stored.year,
  month: stored.month,
  createdAt: stored.createdAt,
});

export const useMonths = () => {
  return useQuery({
    queryKey: ['months'],
    queryFn: async () => {
      const stored = await monthsApi.getAll();
      return stored.map(convertStoredMonth);
    },
  });
};

export const useMonth = (id: string) => {
  return useQuery({
    queryKey: ['month', id],
    queryFn: async () => {
      const stored = await monthsApi.getById(id);
      return stored ? convertStoredMonth(stored) : null;
    },
  });
};

export const useCreateMonth = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (month: Omit<Month, 'id' | 'createdAt'>) => {
      const stored = await monthsApi.create(month);
      return convertStoredMonth(stored);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['months'] });
    },
  });
};

export const useUpdateMonth = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Month> }) => {
      const stored = await monthsApi.update(id, updates);
      return stored ? convertStoredMonth(stored) : null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['months'] });
    },
  });
};

export const useDeleteMonth = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await monthsApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['months'] });
    },
  });
};

