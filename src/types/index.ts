export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string; // ISO date string
  completed: boolean;
  monthId: string;
}

export interface Month {
  id: string;
  name: string; // e.g., "Styczeń 2025"
  year: number;
  month: number; // 1-12
  createdAt: string; // ISO date string
}

export interface ExpenseFormData {
  name: string;
  amount: string;
  category: string;
  date: string;
}

export interface CategorySummary {
  category: string;
  total: number;
  completed: number;
  pending: number;
}

export interface MonthSummary {
  totalExpenses: number;
  completedExpenses: number;
  pendingExpenses: number;
  categorySummaries: CategorySummary[];
}

