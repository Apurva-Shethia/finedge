// ============================================================
// Transaction Service
// Business logic for transaction CRUD and summaries
// ============================================================

const Transaction = require('../models/transactionModel');
const cache = require('../utils/cache');
const analytics = require('../utils/analytics');
const { autoCategorize } = require('../utils/aiHelper');
const { ValidationError, NotFoundError } = require('../utils/customErrors');

/**
 * Create a new transaction
 * @param {string} userId
 * @param {object} data - { type, category, amount, description, date, tags }
 * @returns {object} created transaction
 */
const createTransaction = async (userId, data) => {
  // Auto-categorize if no category provided
  if (!data.category && data.description) {
    data.category = autoCategorize(data.description);
  }

  const transaction = await Transaction.create({
    userId,
    ...data,
  });

  // Invalidate cached summaries for this user
  cache.invalidateByPrefix(`summary_${userId}`);

  return transaction;
};

/**
 * Get all transactions for a user with optional filters
 * @param {string} userId
 * @param {object} filters - { type, category, startDate, endDate, page, limit }
 * @returns {object} { transactions, pagination }
 */
const getTransactions = async (userId, filters = {}) => {
  const { type, category, startDate, endDate, page = 1, limit = 20 } = filters;

  const query = { userId };

  if (type) query.type = type;
  if (category) query.category = category.toLowerCase();
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.date.$lte = end;
    }
  }

  const skip = (page - 1) * limit;
  const total = await Transaction.countDocuments(query);

  const transactions = await Transaction.find(query)
    .sort({ date: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  return {
    transactions,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single transaction by ID
 * @param {string} userId
 * @param {string} transactionId
 * @returns {object} transaction
 */
const getTransactionById = async (userId, transactionId) => {
  const transaction = await Transaction.findOne({
    _id: transactionId,
    userId,
  }).lean();

  if (!transaction) {
    throw new NotFoundError('Transaction');
  }

  return transaction;
};

/**
 * Update a transaction
 * @param {string} userId
 * @param {string} transactionId
 * @param {object} updates - fields to update
 * @returns {object} updated transaction
 */
const updateTransaction = async (userId, transactionId, updates) => {
  // Prevent changing userId
  delete updates.userId;

  const transaction = await Transaction.findOneAndUpdate(
    { _id: transactionId, userId },
    updates,
    { new: true, runValidators: true }
  );

  if (!transaction) {
    throw new NotFoundError('Transaction');
  }

  // Invalidate cached summaries
  cache.invalidateByPrefix(`summary_${userId}`);

  return transaction;
};

/**
 * Delete a transaction
 * @param {string} userId
 * @param {string} transactionId
 * @returns {object} deleted transaction
 */
const deleteTransaction = async (userId, transactionId) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: transactionId,
    userId,
  });

  if (!transaction) {
    throw new NotFoundError('Transaction');
  }

  // Invalidate cached summaries
  cache.invalidateByPrefix(`summary_${userId}`);

  return transaction;
};

/**
 * Get income-expense summary for a user (with caching)
 * @param {string} userId
 * @param {object} filters - { startDate, endDate }
 * @returns {object} summary with analytics
 */
const getSummary = async (userId, filters = {}) => {
  const { startDate, endDate } = filters;
  const cacheKey = `summary_${userId}_${startDate || 'all'}_${endDate || 'all'}`;

  // Check cache first
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  // Build query
  const query = { userId };
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.date.$lte = end;
    }
  }

  const transactions = await Transaction.find(query).lean();

  // Use analytics utility for computations
  const summary = analytics.calculateSummary(transactions);
  const byCategory = analytics.getByCategory(transactions, 'expense');
  const monthlyTrends = analytics.getMonthlyTrends(transactions);

  const result = {
    summary,
    expensesByCategory: byCategory,
    monthlyTrends,
    transactionCount: transactions.length,
  };

  // Cache for 10 minutes
  cache.set(cacheKey, result, 600);

  return result;
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
