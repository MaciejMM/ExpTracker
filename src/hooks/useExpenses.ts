import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Expense } from '@/types';
import { expensesApi, StoredExpense } from '@/api/db';

const convertStoredExpense = (stored: StoredExpense): Expense => ({
  id: stored.id,
  name: stored.name,
  amount: stored.amount,
  category: stored.category,
  date: stored.date,
  completed: stored.completed,
  monthId: stored.monthId,
});

export const useExpenses = (monthId: string) => {
  return useQuery({
    queryKey: ['expenses', monthId],
    queryFn: async () => {
      const stored = await expensesApi.getByMonthId(monthId);
      return stored.map(convertStoredExpense);
    },
  });
};

export const useExpense = (id: string) => {
  return useQuery({
    queryKey: ['expense', id],
    queryFn: async () => {
      const stored = await expensesApi.getById(id);
      return stored ? convertStoredExpense(stored) : null;
    },
  });
};

export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (expense: Omit<Expense, 'id'>) => {
      const stored = await expensesApi.create(expense);
      return convertStoredExpense(stored);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.monthId] });
    },
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Expense> }) => {
      const stored = await expensesApi.update(id, updates);
      return stored ? convertStoredExpense(stored) : null;
    },
    onSuccess: (data) => {
      if (data) {
        queryClient.invalidateQueries({ queryKey: ['expenses', data.monthId] });
        queryClient.invalidateQueries({ queryKey: ['expense', data.id] });
      }
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, monthId }: { id: string; monthId: string }) => {
      await expensesApi.delete(id);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.monthId] });
    },
  });
};

export const useCopyExpenses = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      expenseIds, 
      targetMonthId 
    }: { 
      expenseIds: string[]; 
      targetMonthId: string;
    }) => {
      const allExpenses = await expensesApi.getAll();
      const expensesToCopy = allExpenses.filter(e => expenseIds.includes(e.id));
      
      const newExpenses = expensesToCopy.map(expense => ({
        name: expense.name,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        completed: false, // Reset completed status
        monthId: targetMonthId,
      }));
      
      const created = await expensesApi.createMany(newExpenses);
      return created.map(convertStoredExpense);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.targetMonthId] });
    },
  });
};

