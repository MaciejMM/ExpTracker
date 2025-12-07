import request from 'supertest';
import app from '../src/server';
import mongoose from 'mongoose';
import Month from '../src/models/Month';
import Expense from '../src/models/Expense';

afterEach(async () => {
  await Expense.deleteMany({});
  await Month.deleteMany({});
});

describe('Summary API', () => {
  describe('GET /api/summary/:monthId', () => {
    it('should get summary for a month', async () => {
      const month = await Month.create({ year: 2024, month: 1 });

      await Expense.create([
        {
          monthId: month._id,
          name: 'Groceries',
          amount: 100,
          category: 'Food',
          date: new Date('2024-01-15'),
          completed: true,
        },
        {
          monthId: month._id,
          name: 'Gas',
          amount: 50,
          category: 'Transport',
          date: new Date('2024-01-20'),
          completed: true,
        },
        {
          monthId: month._id,
          name: 'Restaurant',
          amount: 75,
          category: 'Food',
          date: new Date('2024-01-25'),
          completed: false,
        },
      ]);

      const response = await request(app).get(`/api/summary/${month._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalAmount).toBe(225);
      expect(response.body.data.completedAmount).toBe(150);
      expect(response.body.data.remainingAmount).toBe(75);
      
      // Check category grouping
      const foodCategory = response.body.data.byCategory.find(
        (c: any) => c.category === 'Food'
      );
      expect(foodCategory).toBeDefined();
      expect(foodCategory.sum).toBe(175);

      const transportCategory = response.body.data.byCategory.find(
        (c: any) => c.category === 'Transport'
      );
      expect(transportCategory).toBeDefined();
      expect(transportCategory.sum).toBe(50);
    });

    it('should return zero values for month with no expenses', async () => {
      const month = await Month.create({ year: 2024, month: 1 });

      const response = await request(app).get(`/api/summary/${month._id}`);

      expect(response.status).toBe(200);
      expect(response.body.data.totalAmount).toBe(0);
      expect(response.body.data.completedAmount).toBe(0);
      expect(response.body.data.remainingAmount).toBe(0);
      expect(response.body.data.byCategory).toEqual([]);
    });

    it('should return 400 for invalid monthId', async () => {
      const response = await request(app).get('/api/summary/invalid-id');

      expect(response.status).toBe(400);
    });
  });
});
