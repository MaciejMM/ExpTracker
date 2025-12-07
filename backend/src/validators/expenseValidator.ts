import { z } from 'zod';

export const createExpenseSchema = z.object({
  body: z.object({
    monthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid month ID'),
    name: z
      .string()
      .min(1, 'Name is required')
      .max(200, 'Name cannot exceed 200 characters'),
    amount: z
      .number()
      .nonnegative('Amount must be >= 0'),
    category: z
      .string()
      .min(1, 'Category is required')
      .max(100, 'Category cannot exceed 100 characters'),
    date: z.coerce.date(),
    completed: z.boolean().optional().default(false),
  }),
});

export const getExpensesSchema = z.object({
  query: z
    .object({
      monthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid month ID'),
    })
    .partial(),
});

export const getExpenseSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid expense ID'),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid expense ID'),
  }),
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    amount: z.number().nonnegative().optional(),
    category: z.string().min(1).max(100).optional(),
    date: z.coerce.date().optional(),
    completed: z.boolean().optional(),
    monthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid month ID').optional(),
  }),
});

export const deleteExpenseSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid expense ID'),
  }),
});

export const copyExpensesSchema = z.object({
  body: z.object({
    currentMonthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid current month ID'),
    previousMonthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid previous month ID'),
    expenseIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid expense ID')),
  }),
});

export const getSummarySchema = z.object({
  params: z.object({
    monthId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid month ID'),
  }),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>['body'];
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>['body'];
export type CopyExpensesInput = z.infer<typeof copyExpensesSchema>['body'];
