import { create } from 'zustand';
import { Expense } from '@/types';
import { expensesApi, StoredExpense } from '@/api/db';

interface ExpensesState {
  expenses: Expense[];
  isLoading: boolean;
  fetchExpenses: (monthId: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<Expense>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  toggleCompleted: (id: string) => Promise<void>;
}

const convertStoredExpense = (stored: StoredExpense): Expense => ({
  id: stored.id,
  name: stored.name,
  amount: stored.amount,
  category: stored.category,
  date: stored.date,
  completed: stored.completed,
  monthId: stored.monthId,
});

export const useExpensesStore = create<ExpensesState>((set, get) => ({
  expenses: [],
  isLoading: false,

  fetchExpenses: async (monthId: string) => {
    set({ isLoading: true });
    try {
      const stored = await expensesApi.getByMonthId(monthId);
      const expenses = stored.map(convertStoredExpense);
      set({ expenses, isLoading: false });
    } catch (error) {
      console.error('Error fetching expenses:', error);
      set({ isLoading: false });
    }
  },

  addExpense: async (expenseData) => {
    const stored = await expensesApi.create(expenseData);
    const expense = convertStoredExpense(stored);
    set((state) => ({ expenses: [...state.expenses, expense] }));
    return expense;
  },

  updateExpense: async (id, updates) => {
    const stored = await expensesApi.update(id, updates);
    if (stored) {
      const expense = convertStoredExpense(stored);
      set((state) => ({
        expenses: state.expenses.map((e) => (e.id === id ? expense : e)),
      }));
    }
  },

  deleteExpense: async (id) => {
    await expensesApi.delete(id);
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    }));
  },

  toggleCompleted: async (id) => {
    const expense = get().expenses.find((e) => e.id === id);
    if (expense) {
      await get().updateExpense(id, { completed: !expense.completed });
    }
  },
}));

