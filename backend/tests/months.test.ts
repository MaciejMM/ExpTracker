import request from 'supertest';
import app from '../src/server';
import mongoose from 'mongoose';
import Month from '../src/models/Month';

afterEach(async () => {
  await Month.deleteMany({});
});

describe('Months API', () => {
  describe('POST /api/months', () => {
    it('should create a new month', async () => {
      const response = await request(app)
        .post('/api/months')
        .send({
          year: 2024,
          month: 1,
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.year).toBe(2024);
      expect(response.body.data.month).toBe(1);
      expect(response.body.data._id).toBeDefined();
    });

    it('should reject invalid month value', async () => {
      const response = await request(app)
        .post('/api/months')
        .send({
          year: 2024,
          month: 13,
        });

      expect(response.status).toBe(400);
    });

    it('should reject duplicate month', async () => {
      await Month.create({ year: 2024, month: 1 });

      const response = await request(app)
        .post('/api/months')
        .send({
          year: 2024,
          month: 1,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/months', () => {
    it('should get all months', async () => {
      await Month.create([
        { year: 2024, month: 1 },
        { year: 2024, month: 2 },
      ]);

      const response = await request(app).get('/api/months');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);
    });
  });

  describe('GET /api/months/:id', () => {
    it('should get a month by id', async () => {
      const month = await Month.create({ year: 2024, month: 1 });

      const response = await request(app).get(`/api/months/${month._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id.toString()).toBe(month._id.toString());
    });

    it('should return 404 for non-existent month', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).get(`/api/months/${fakeId}`);

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/months/:id', () => {
    it('should delete a month', async () => {
      const month = await Month.create({ year: 2024, month: 1 });

      const response = await request(app).delete(`/api/months/${month._id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedMonth = await Month.findById(month._id);
      expect(deletedMonth).toBeNull();
    });

    it('should return 404 for non-existent month', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).delete(`/api/months/${fakeId}`);

      expect(response.status).toBe(404);
    });
  });
});
