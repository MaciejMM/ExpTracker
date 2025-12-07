import { Router, type IRouter } from 'express';
import { ExpenseController } from '../controllers/expenseController';
import { validate } from '../middleware/validator';
import {
  createExpenseSchema,
  getExpensesSchema,
  getExpenseSchema,
  updateExpenseSchema,
  deleteExpenseSchema,
  copyExpensesSchema,
} from '../validators/expenseValidator';

const router: IRouter = Router();
const expenseController = new ExpenseController();

router.post(
  '/',
  validate(createExpenseSchema),
  expenseController.createExpense.bind(expenseController)
);

router.get(
  '/',
  validate(getExpensesSchema),
  expenseController.getExpenses.bind(expenseController)
);

router.get(
  '/:id',
  validate(getExpenseSchema),
  expenseController.getExpenseById.bind(expenseController)
);

router.patch(
  '/:id',
  validate(updateExpenseSchema),
  expenseController.updateExpense.bind(expenseController)
);

router.delete(
  '/:id',
  validate(deleteExpenseSchema),
  expenseController.deleteExpense.bind(expenseController)
);

router.post(
  '/copy-from-previous',
  validate(copyExpensesSchema),
  expenseController.copyExpensesFromPreviousMonth.bind(expenseController)
);

export default router;
