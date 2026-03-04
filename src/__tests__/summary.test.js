// ============================================================
// Summary & Analytics Tests
// Tests for /summary endpoint, analytics utility, and aiHelper
// ============================================================

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

jest.mock('../models/transactionModel');
const Transaction = require('../models/transactionModel');

const app = require('../app');
const analytics = require('../utils/analytics');
const { autoCategorize, generateSavingTips } = require('../utils/aiHelper');
const cache = require('../utils/cache');

const TEST_USER_ID = new mongoose.Types.ObjectId().toString();
const TEST_TOKEN = jwt.sign(
  { userId: TEST_USER_ID, email: 'test@test.com' },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

const MOCK_TRANSACTIONS = [
  { type: 'income', category: 'salary', amount: 5000, date: new Date('2026-02-01') },
  { type: 'expense', category: 'food', amount: 500, date: new Date('2026-02-05') },
  { type: 'expense', category: 'transport', amount: 200, date: new Date('2026-02-10') },
  { type: 'expense', category: 'entertainment', amount: 100, date: new Date('2026-02-15') },
  { type: 'income', category: 'freelance', amount: 1000, date: new Date('2026-02-20') },
];

// ─── Analytics Utility Tests ───────────────────────────────────
describe('Analytics Utility', () => {
  describe('calculateSummary()', () => {
    it('should correctly calculate income, expenses, and balance', () => {
      const result = analytics.calculateSummary(MOCK_TRANSACTIONS);

      expect(result.totalIncome).toBe(6000);
      expect(result.totalExpenses).toBe(800);
      expect(result.balance).toBe(5200);
    });

    it('should return zeros when no transactions', () => {
      const result = analytics.calculateSummary([]);
      expect(result.totalIncome).toBe(0);
      expect(result.totalExpenses).toBe(0);
      expect(result.balance).toBe(0);
    });
  });

  describe('getByCategory()', () => {
    it('should group expenses by category and calculate percentages', () => {
      const result = analytics.getByCategory(MOCK_TRANSACTIONS, 'expense');

      expect(result).toHaveLength(3);
      const foodEntry = result.find((r) => r.category === 'food');
      expect(foodEntry.total).toBe(500);
      expect(foodEntry.percentage).toBeCloseTo(62.5, 1);
    });

    it('should return all categories if no type filter', () => {
      const result = analytics.getByCategory(MOCK_TRANSACTIONS);
      expect(result.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('getMonthlyTrends()', () => {
    it('should group transactions by month', () => {
      const result = analytics.getMonthlyTrends(MOCK_TRANSACTIONS);

      expect(result).toHaveLength(1); // All in 2026-02
      expect(result[0].month).toBe('2026-02');
      expect(result[0].income).toBe(6000);
      expect(result[0].expenses).toBe(800);
    });
  });

  describe('filterByDateRange()', () => {
    it('should filter transactions within a date range', () => {
      const result = analytics.filterByDateRange(MOCK_TRANSACTIONS, '2026-02-01', '2026-02-10');
      expect(result).toHaveLength(3);
    });

    it('should return all transactions if no range provided', () => {
      const result = analytics.filterByDateRange(MOCK_TRANSACTIONS);
      expect(result).toHaveLength(5);
    });
  });

  describe('filterByCategory()', () => {
    it('should filter transactions by category (case-insensitive)', () => {
      const result = analytics.filterByCategory(MOCK_TRANSACTIONS, 'FOOD');
      expect(result).toHaveLength(1);
      expect(result[0].category).toBe('food');
    });
  });
});

// ─── AI Helper Tests ──────────────────────────────────────────
describe('AI Helper', () => {
  describe('autoCategorize()', () => {
    it('should categorize food-related expenses', () => {
      expect(autoCategorize('lunch at restaurant')).toBe('food');
      expect(autoCategorize('Grocery shopping')).toBe('food');
    });

    it('should categorize transport expenses', () => {
      expect(autoCategorize('Uber ride')).toBe('transport');
      expect(autoCategorize('fuel for car')).toBe('transport');
    });

    it('should categorize entertainment expenses', () => {
      expect(autoCategorize('Netflix subscription')).toBe('entertainment');
    });

    it('should return "other" for unrecognized descriptions', () => {
      expect(autoCategorize('miscellaneous xyz')).toBe('other');
    });

    it('should return "other" if description is empty', () => {
      expect(autoCategorize('')).toBe('other');
      expect(autoCategorize(null)).toBe('other');
    });
  });

  describe('generateSavingTips()', () => {
    it('should warn if savings rate is below 10%', () => {
      const summary = { totalIncome: 1000, totalExpenses: 950, balance: 50 };
      const tips = generateSavingTips(summary, []);
      expect(tips.some((t) => t.includes('10%'))).toBe(true);
    });

    it('should warn if spending more than earning', () => {
      const summary = { totalIncome: 1000, totalExpenses: 1200, balance: -200 };
      const tips = generateSavingTips(summary, []);
      expect(tips.some((t) => t.includes('more than you earn'))).toBe(true);
    });

    it('should give category-specific tips for high food spending', () => {
      const summary = { totalIncome: 1000, totalExpenses: 500, balance: 500 };
      const breakdown = [{ category: 'food', total: 400, percentage: 80 }];
      const tips = generateSavingTips(summary, breakdown);
      expect(tips.some((t) => t.includes('Food expenses'))).toBe(true);
    });
  });
});

// ─── GET /summary Endpoint Tests ─────────────────────────────
describe('GET /summary', () => {
  beforeEach(() => {
    cache.flush(); // Clear cache before each test
    jest.clearAllMocks(); // Reset mock call counts before each test
  });

  it('should return summary with analytics', async () => {
    Transaction.find.mockReturnValue({ lean: jest.fn().mockResolvedValue(MOCK_TRANSACTIONS) });

    const res = await request(app)
      .get('/summary')
      .set('Authorization', `Bearer ${TEST_TOKEN}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('summary');
    expect(res.body.data.summary).toHaveProperty('totalIncome');
    expect(res.body.data.summary).toHaveProperty('totalExpenses');
    expect(res.body.data.summary).toHaveProperty('balance');
    expect(res.body.data).toHaveProperty('expensesByCategory');
    expect(res.body.data).toHaveProperty('monthlyTrends');
    expect(res.body.data).toHaveProperty('savingTips');
  });

  it('should serve from cache on second request', async () => {
    Transaction.find.mockReturnValue({ lean: jest.fn().mockResolvedValue(MOCK_TRANSACTIONS) });

    // First request — populates cache
    await request(app).get('/summary').set('Authorization', `Bearer ${TEST_TOKEN}`);

    // Second request — should use cache, not hit DB again
    const res = await request(app)
      .get('/summary')
      .set('Authorization', `Bearer ${TEST_TOKEN}`);

    expect(res.statusCode).toBe(200);
    // Transaction.find should have been called only ONCE (first request)
    expect(Transaction.find).toHaveBeenCalledTimes(1);
  });

  it('should return 401 without authentication', async () => {
    const res = await request(app).get('/summary');
    expect(res.statusCode).toBe(401);
  });
});
