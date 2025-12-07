import request from 'supertest';
import app from '../src/server';
import mongoose from 'mongoose';
import Month from '../src/models/Month';
import Expense from '../src/models/Expense';

afterEach(async () => {
  await Expense.deleteMany({});
  await Month.deleteMany({});
});

describe('Expenses API', () => {
  let monthId: mongoose.Types.ObjectId;

  beforeEach(async () => {
    const month = await Month.create({ year: 2024, month: 1 });
    monthId = month._id;
  });

  describe('POST /api/expenses', () => {
    it('should create a new expense', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({
          monthId: monthId.toString(),
          name: 'Groceries',
          amount: 100.50,
          category: 'Food',
          date: '2024-01-15',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Groceries');
      expect(response.body.data.amount).toBe(100.50);
      expect(response.body.data.completed).toBe(false);
    });

    it('should reject invalid monthId', async () => {
      const response = await request(app)
        .post('/api/expenses')
        .send({
          monthId: 'invalid-id',
          name: 'Groceries',
          amount: 100,
          category: 'Food',
          date: '2024-01-15',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/expenses', () => {
    it('should get all expenses', async () => {
      await Expense.create([
        {
          monthId,
          name: 'Expense 1',
          amount: 100,
          category: 'Food',
          date: new Date('2024-01-15'),
        },
        {
          monthId,
          name: 'Expense 2',
          amount: 50,
          category: 'Transport',
          date: new Date('2024-01-20'),
        },
      ]);

      const response = await request(app).get('/api/expenses');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);
    });

    it('should filter expenses by monthId', async () => {
      const month2 = await Month.create({ year: 2024, month: 2 });
      
      await Expense.create([
        {
          monthId,
          name: 'Expense 1',
          amount: 100,
          category: 'Food',
          date: new Date('2024-01-15'),
        },
        {
          monthId: month2._id,
          name: 'Expense 2',
          amount: 50,
          category: 'Transport',
          date: new Date('2024-02-15'),
        },
      ]);

      const response = await request(app)
        .get('/api/expenses')
        .query({ monthId: monthId.toString() });

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].monthId.toString()).toBe(monthId.toString());
    });
  });

  describe('GET /api/expenses/:id', () => {
    it('should get an expense by id', async () => {
      const expense = await Expense.create({
        monthId,
        name: 'Groceries',
        amount: 100,
        category: 'Food',
        date: new Date('2024-01-15'),
      });

      const response = await request(app).get(`/api/expenses/${expense._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id.toString()).toBe(expense._id.toString());
    });

    it('should return 404 for non-existent expense', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).get(`/api/expenses/${fakeId}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /api/expenses/:id', () => {
    it('should update an expense', async () => {
      const expense = await Expense.create({
        monthId,
        name: 'Groceries',
        amount: 100,
        category: 'Food',
        date: new Date('2024-01-15'),
      });

      const response = await request(app)
        .patch(`/api/expenses/${expense._id}`)
        .send({
          name: 'Updated Groceries',
          amount: 150,
          completed: true,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Updated Groceries');
      expect(response.body.data.amount).toBe(150);
      expect(response.body.data.completed).toBe(true);
    });
  });

  describe('DELETE /api/expenses/:id', () => {
    it('should delete an expense', async () => {
      const expense = await Expense.create({
        monthId,
        name: 'Groceries',
        amount: 100,
        category: 'Food',
        date: new Date('2024-01-15'),
      });

      const response = await request(app).delete(`/api/expenses/${expense._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedExpense = await Expense.findById(expense._id);
      expect(deletedExpense).toBeNull();
    });
  });

  describe('POST /api/expenses/copy-from-previous', () => {
    it('should copy expenses from previous month', async () => {
      const previousMonth = await Month.create({ year: 2024, month: 2 });
      const currentMonth = await Month.create({ year: 2024, month: 3 });

      const expense1 = await Expense.create({
        monthId: previousMonth._id,
        name: 'Expense 1',
        amount: 100,
        category: 'Food',
        date: new Date('2024-02-15'),
        completed: true,
      });

      const expense2 = await Expense.create({
        monthId: previousMonth._id,
        name: 'Expense 2',
        amount: 50,
        category: 'Transport',
        date: new Date('2024-02-20'),
        completed: true,
      });

      const response = await request(app)
        .post('/api/expenses/copy-from-previous')
        .send({
          currentMonthId: currentMonth._id.toString(),
          previousMonthId: previousMonth._id.toString(),
          expenseIds: [expense1._id.toString(), expense2._id.toString()],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);
      
      // Check that expenses were copied with completed=false
      expect(response.body.data[0].monthId.toString()).toBe(currentMonth._id.toString());
      expect(response.body.data[0].completed).toBe(false);
      expect(response.body.data[1].completed).toBe(false);

      // Verify expenses exist in database
      const copiedExpenses = await Expense.find({ monthId: currentMonth._id });
      expect(copiedExpenses.length).toBe(2);
    });

    it('should return 404 if no expenses found', async () => {
      const previousMonth = await Month.create({ year: 2024, month: 2 });
      const currentMonth = await Month.create({ year: 2024, month: 3 });
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .post('/api/expenses/copy-from-previous')
        .send({
          currentMonthId: currentMonth._id.toString(),
          previousMonthId: previousMonth._id.toString(),
          expenseIds: [fakeId.toString()],
        });

      expect(response.status).toBe(404);
    });
  });
});
