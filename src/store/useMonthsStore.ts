import { create } from 'zustand';
import { Month } from '@/types';
import { monthsApi, StoredMonth } from '@/api/db';

interface MonthsState {
  months: Month[];
  isLoading: boolean;
  fetchMonths: () => Promise<void>;
  addMonth: (month: Omit<Month, 'id' | 'createdAt'>) => Promise<Month>;
  updateMonth: (id: string, updates: Partial<Month>) => Promise<void>;
  deleteMonth: (id: string) => Promise<void>;
}

const convertStoredMonth = (stored: StoredMonth): Month => ({
  id: stored.id,
  name: stored.name,
  year: stored.year,
  month: stored.month,
  createdAt: stored.createdAt,
});

export const useMonthsStore = create<MonthsState>((set) => ({
  months: [],
  isLoading: false,

  fetchMonths: async () => {
    set({ isLoading: true });
    try {
      const stored = await monthsApi.getAll();
      const months = stored.map(convertStoredMonth);
      set({ months, isLoading: false });
    } catch (error) {
      console.error('Error fetching months:', error);
      set({ isLoading: false });
    }
  },

  addMonth: async (monthData) => {
    const stored = await monthsApi.create(monthData);
    const month = convertStoredMonth(stored);
    set((state) => ({ months: [...state.months, month] }));
    return month;
  },

  updateMonth: async (id, updates) => {
    const stored = await monthsApi.update(id, updates);
    if (stored) {
      const month = convertStoredMonth(stored);
      set((state) => ({
        months: state.months.map((m) => (m.id === id ? month : m)),
      }));
    }
  },

  deleteMonth: async (id) => {
    await monthsApi.delete(id);
    set((state) => ({
      months: state.months.filter((m) => m.id !== id),
    }));
  },
}));

