import AsyncStorage from '@react-native-async-storage/async-storage';

const MONTHS_KEY = '@exptracker:months';
const EXPENSES_KEY = '@exptracker:expenses';

export interface StoredMonth {
  id: string;
  name: string;
  year: number;
  month: number;
  createdAt: string;
}

export interface StoredExpense {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
  completed: boolean;
  monthId: string;
}

// Months API
export const monthsApi = {
  async getAll(): Promise<StoredMonth[]> {
    try {
      const data = await AsyncStorage.getItem(MONTHS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching months:', error);
      return [];
    }
  },

  async getById(id: string): Promise<StoredMonth | null> {
    const months = await monthsApi.getAll();
    return months.find(m => m.id === id) || null;
  },

  async create(month: Omit<StoredMonth, 'id' | 'createdAt'>): Promise<StoredMonth> {
    const months = await monthsApi.getAll();
    const newMonth: StoredMonth = {
      ...month,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    months.push(newMonth);
    await AsyncStorage.setItem(MONTHS_KEY, JSON.stringify(months));
    return newMonth;
  },

  async update(id: string, updates: Partial<StoredMonth>): Promise<StoredMonth | null> {
    const months = await monthsApi.getAll();
    const index = months.findIndex(m => m.id === id);
    if (index === -1) return null;
    months[index] = { ...months[index], ...updates };
    await AsyncStorage.setItem(MONTHS_KEY, JSON.stringify(months));
    return months[index];
  },

  async delete(id: string): Promise<boolean> {
    const months = await monthsApi.getAll();
    const filtered = months.filter(m => m.id !== id);
    await AsyncStorage.setItem(MONTHS_KEY, JSON.stringify(filtered));
    
    // Also delete all expenses for this month
    const expenses = await expensesApi.getAll();
    const filteredExpenses = expenses.filter(e => e.monthId !== id);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(filteredExpenses));
    
    return true;
  },
};

// Expenses API
export const expensesApi = {
  async getAll(): Promise<StoredExpense[]> {
    try {
      const data = await AsyncStorage.getItem(EXPENSES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching expenses:', error);
      return [];
    }
  },

  async getByMonthId(monthId: string): Promise<StoredExpense[]> {
    const expenses = await expensesApi.getAll();
    return expenses.filter(e => e.monthId === monthId);
  },

  async getById(id: string): Promise<StoredExpense | null> {
    const expenses = await expensesApi.getAll();
    return expenses.find(e => e.id === id) || null;
  },

  async create(expense: Omit<StoredExpense, 'id'>): Promise<StoredExpense> {
    const expenses = await expensesApi.getAll();
    const newExpense: StoredExpense = {
      ...expense,
      id: Date.now().toString(),
    };
    expenses.push(newExpense);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return newExpense;
  },

  async update(id: string, updates: Partial<StoredExpense>): Promise<StoredExpense | null> {
    const expenses = await expensesApi.getAll();
    const index = expenses.findIndex(e => e.id === id);
    if (index === -1) return null;
    expenses[index] = { ...expenses[index], ...updates };
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return expenses[index];
  },

  async delete(id: string): Promise<boolean> {
    const expenses = await expensesApi.getAll();
    const filtered = expenses.filter(e => e.id !== id);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(filtered));
    return true;
  },

  async createMany(expenses: Omit<StoredExpense, 'id'>[]): Promise<StoredExpense[]> {
    const allExpenses = await expensesApi.getAll();
    const newExpenses: StoredExpense[] = expenses.map((expense, index) => ({
      ...expense,
      id: `${Date.now()}_${index}`,
    }));
    allExpenses.push(...newExpenses);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(allExpenses));
    return newExpenses;
  },
};

// Initialize with sample data if empty
export const initializeSampleData = async () => {
  const months = await monthsApi.getAll();
  if (months.length === 0) {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    
    const monthNames = [
      'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
      'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
    ];

    // Create current month
    const month1 = await monthsApi.create({
      name: `${monthNames[currentMonth - 1]} ${currentYear}`,
      year: currentYear,
      month: currentMonth,
    });

    // Create previous month
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const month2 = await monthsApi.create({
      name: `${monthNames[prevMonth - 1]} ${prevYear}`,
      year: prevYear,
      month: prevMonth,
    });

    // Add sample expenses to previous month
    await expensesApi.createMany([
      {
        name: 'Zakupy spożywcze',
        amount: 450.50,
        category: 'Jedzenie',
        date: new Date(prevYear, prevMonth - 1, 5).toISOString(),
        completed: true,
        monthId: month2.id,
      },
      {
        name: 'Paliwo',
        amount: 300.00,
        category: 'Transport',
        date: new Date(prevYear, prevMonth - 1, 10).toISOString(),
        completed: true,
        monthId: month2.id,
      },
      {
        name: 'Netflix',
        amount: 49.99,
        category: 'Rozrywka',
        date: new Date(prevYear, prevMonth - 1, 1).toISOString(),
        completed: true,
        monthId: month2.id,
      },
      {
        name: 'Czynsz',
        amount: 1200.00,
        category: 'Mieszkanie',
        date: new Date(prevYear, prevMonth - 1, 1).toISOString(),
        completed: true,
        monthId: month2.id,
      },
    ]);
  }
};

