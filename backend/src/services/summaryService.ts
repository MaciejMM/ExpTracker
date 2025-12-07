import Expense from '../models/Expense';
import { ApiError } from '../utils/ApiError';
import mongoose from 'mongoose';

interface CategorySummary {
  category: string;
  sum: number;
}

export interface SummaryResult {
  totalAmount: number;
  completedAmount: number;
  remainingAmount: number;
  byCategory: CategorySummary[];
}

export class SummaryService {
  async getSummaryForMonth(monthId: string): Promise<SummaryResult> {
    if (!mongoose.Types.ObjectId.isValid(monthId)) {
      throw new ApiError(400, 'Invalid month ID');
    }

    const expenses = await Expense.find({ monthId });

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const completedAmount = expenses
      .filter((exp) => exp.completed)
      .reduce((sum, exp) => sum + exp.amount, 0);
    const remainingAmount = totalAmount - completedAmount;

    // Group by category
    const categoryMap = new Map<string, number>();
    expenses.forEach((exp) => {
      const current = categoryMap.get(exp.category) || 0;
      categoryMap.set(exp.category, current + exp.amount);
    });

    const byCategory: CategorySummary[] = Array.from(categoryMap.entries()).map(
      ([category, sum]) => ({ category, sum })
    );

    // Sort by sum descending
    byCategory.sort((a, b) => b.sum - a.sum);

    return {
      totalAmount,
      completedAmount,
      remainingAmount,
      byCategory,
    };
  }
}




