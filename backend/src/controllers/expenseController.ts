import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from '../services/expenseService';
import { ApiError } from '../utils/ApiError';

const expenseService = new ExpenseService();

export class ExpenseController {
  async createExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const expense = await expenseService.createExpense(req.body);
      res.status(201).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExpenses(req: Request, res: Response, next: NextFunction) {
    try {
      const { monthId } = req.query;
      const expenses = await expenseService.getExpenses(monthId as string | undefined);
      res.json({
        success: true,
        data: expenses,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExpenseById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const expense = await expenseService.getExpenseById(id);
      
      if (!expense) {
        throw new ApiError(404, 'Expense not found');
      }

      res.json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const expense = await expenseService.updateExpense(id, req.body);
      
      if (!expense) {
        throw new ApiError(404, 'Expense not found');
      }

      res.json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteExpense(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const deleted = await expenseService.deleteExpense(id);
      
      if (!deleted) {
        throw new ApiError(404, 'Expense not found');
      }

      res.json({
        success: true,
        message: 'Expense deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async copyExpensesFromPreviousMonth(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { currentMonthId, previousMonthId, expenseIds } = req.body;
      const copiedExpenses = await expenseService.copyExpensesFromPreviousMonth(
        currentMonthId,
        previousMonthId,
        expenseIds
      );

      res.status(201).json({
        success: true,
        data: copiedExpenses,
        message: `Successfully copied ${copiedExpenses.length} expense(s)`,
      });
    } catch (error) {
      next(error);
    }
  }
}




