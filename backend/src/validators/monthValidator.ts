import { z } from 'zod';

export const createMonthSchema = z.object({
  body: z.object({
    year: z
      .number()
      .int()
      .min(2000, 'Year must be >= 2000')
      .max(2100, 'Year must be <= 2100'),
    month: z
      .number()
      .int()
      .min(1, 'Month must be between 1 and 12')
      .max(12, 'Month must be between 1 and 12'),
  }),
});

export const getMonthSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid month ID'),
  }),
});

export type CreateMonthInput = z.infer<typeof createMonthSchema>['body'];
export type GetMonthParams = z.infer<typeof getMonthSchema>['params'];




