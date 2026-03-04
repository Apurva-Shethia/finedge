// ============================================================
// Transaction API Tests
// Tests for transaction CRUD endpoints
// ============================================================

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

jest.mock('../models/transactionModel');
const Transaction = require('../models/transactionModel');

const app = require('../app');

// Generate a valid JWT for test user
const TEST_USER_ID = new mongoose.Types.ObjectId().toString();
const TEST_TOKEN = jwt.sign(
  { userId: TEST_USER_ID, email: 'test@test.com' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

describe('Transaction Endpoints', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── POST /transactions ────────────────────────────────────
  describe('POST /transactions', () => {
    it('should create a new transaction', async () => {
      const mockTransaction = {
        _id: new mongoose.Types.ObjectId(),
        userId: TEST_USER_ID,
        type: 'expense',
        category: 'food',
        amount: 50,
        description: 'Lunch',
        date: new Date(),
      };

      Transaction.create.mockResolvedValue(mockTransaction);

      const res = await request(app)
        .post('/transactions')
        .set('Authorization', `Bearer ${TEST_TOKEN}`)
        .send({ type: 'expense', category: 'food', amount: 50, description: 'Lunch' });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transaction.amount).toBe(50);
    });

    it('should return 400 if type is missing', async () => {
      const res = await request(app)
        .post('/transactions')
        .set('Authorization', `Bearer ${TEST_TOKEN}`)
        .send({ amount: 50 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 if amount is negative', async () => {
      const res = await request(app)
        .post('/transactions')
        .set('Authorization', `Bearer ${TEST_TOKEN}`)
        .send({ type: 'expense', amount: -20 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 401 if no token provided', async () => {
      const res = await request(app)
        .post('/transactions')
        .send({ type: 'expense', category: 'food', amount: 50 });

      expect(res.statusCode).toBe(401);
    });
  });

  // ─── GET /transactions ─────────────────────────────────────
  describe('GET /transactions', () => {
    it('should return list of transactions with pagination', async () => {
      const mockTransactions = [
        { _id: new mongoose.Types.ObjectId(), type: 'income', amount: 1000, category: 'salary' },
        { _id: new mongoose.Types.ObjectId(), type: 'expense', amount: 50, category: 'food' },
      ];

      Transaction.countDocuments.mockResolvedValue(2);
      Transaction.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockTransactions),
      });

      const res = await request(app)
        .get('/transactions')
        .set('Authorization', `Bearer ${TEST_TOKEN}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transactions).toHaveLength(2);
      expect(res.body.data.pagination).toHaveProperty('total', 2);
    });

    it('should return 401 if no token', async () => {
      const res = await request(app).get('/transactions');
      expect(res.statusCode).toBe(401);
    });
  });

  // ─── GET /transactions/:id ─────────────────────────────────
  describe('GET /transactions/:id', () => {
    it('should return a single transaction', async () => {
      const txId = new mongoose.Types.ObjectId();
      const mockTx = { _id: txId, type: 'expense', amount: 50, category: 'food', userId: TEST_USER_ID };

      Transaction.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(mockTx) });

      const res = await request(app)
        .get(`/transactions/${txId}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transaction.amount).toBe(50);
    });

    it('should return 404 if transaction not found', async () => {
      Transaction.findOne.mockReturnValue({ lean: jest.fn().mockResolvedValue(null) });

      const res = await request(app)
        .get(`/transactions/${new mongoose.Types.ObjectId()}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── PATCH /transactions/:id ───────────────────────────────
  describe('PATCH /transactions/:id', () => {
    it('should update a transaction', async () => {
      const txId = new mongoose.Types.ObjectId();
      const updatedTx = { _id: txId, type: 'expense', amount: 75, category: 'food' };

      Transaction.findOneAndUpdate.mockResolvedValue(updatedTx);

      const res = await request(app)
        .patch(`/transactions/${txId}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`)
        .send({ amount: 75 });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.transaction.amount).toBe(75);
    });

    it('should return 404 if transaction not found', async () => {
      Transaction.findOneAndUpdate.mockResolvedValue(null);

      const res = await request(app)
        .patch(`/transactions/${new mongoose.Types.ObjectId()}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`)
        .send({ amount: 75 });

      expect(res.statusCode).toBe(404);
    });
  });

  // ─── DELETE /transactions/:id ──────────────────────────────
  describe('DELETE /transactions/:id', () => {
    it('should delete a transaction', async () => {
      const txId = new mongoose.Types.ObjectId();
      Transaction.findOneAndDelete.mockResolvedValue({ _id: txId });

      const res = await request(app)
        .delete(`/transactions/${txId}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/deleted/i);
    });

    it('should return 404 if transaction not found', async () => {
      Transaction.findOneAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete(`/transactions/${new mongoose.Types.ObjectId()}`)
        .set('Authorization', `Bearer ${TEST_TOKEN}`);

      expect(res.statusCode).toBe(404);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).delete(`/transactions/${new mongoose.Types.ObjectId()}`);
      expect(res.statusCode).toBe(401);
    });
  });
});
