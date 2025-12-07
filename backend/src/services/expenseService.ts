import Expense, { IExpense } from '../models/Expense';
import { ApiError } from '../utils/ApiError';
import mongoose from 'mongoose';

export class ExpenseService {
  async createExpense(data: {
    monthId: string;
    name: string;
    amount: number;
    category: string;
    date: Date;
    completed?: boolean;
  }): Promise<IExpense> {
    if (!mongoose.Types.ObjectId.isValid(data.monthId)) {
      throw new ApiError(400, 'Invalid month ID');
    }

    const expense = new Expense({
      ...data,
      completed: data.completed ?? false,
    });
    return await expense.save();
  }

  async getExpenses(monthId?: string): Promise<IExpense[]> {
    const query = monthId ? { monthId } : {};
    return await Expense.find(query).sort({ date: -1, createdAt: -1 });
  }

  async getExpenseById(id: string): Promise<IExpense | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid expense ID');
    }
    return await Expense.findById(id);
  }

  async updateExpense(
    id: string,
    updates: Partial<{
      name: string;
      amount: number;
      category: string;
      date: Date;
      completed: boolean;
      monthId: string;
    }>
  ): Promise<IExpense | null> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid expense ID');
    }

    if (updates.monthId && !mongoose.Types.ObjectId.isValid(updates.monthId)) {
      throw new ApiError(400, 'Invalid month ID');
    }

    return await Expense.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
  }

  async deleteExpense(id: string): Promise<boolean> {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, 'Invalid expense ID');
    }
    const result = await Expense.findByIdAndDelete(id);
    return !!result;
  }

  async copyExpensesFromPreviousMonth(
    currentMonthId: string,
    previousMonthId: string,
    expenseIds: string[]
  ): Promise<IExpense[]> {
    if (!mongoose.Types.ObjectId.isValid(currentMonthId)) {
      throw new ApiError(400, 'Invalid current month ID');
    }
    if (!mongoose.Types.ObjectId.isValid(previousMonthId)) {
      throw new ApiError(400, 'Invalid previous month ID');
    }

    // Fetch expenses from previous month
    const expenses = await Expense.find({
      _id: { $in: expenseIds },
      monthId: previousMonthId,
    });

    if (expenses.length === 0) {
      throw new ApiError(404, 'No expenses found to copy');
    }

    // Clone expenses with new monthId
    const clonedExpenses = expenses.map((expense) => ({
      monthId: new mongoose.Types.ObjectId(currentMonthId),
      name: expense.name,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      completed: false, // Reset completed status
      createdAt: new Date(),
    }));

    // Insert all cloned expenses
    const insertedExpenses = await Expense.insertMany(clonedExpenses);
    return insertedExpenses;
  }
}




