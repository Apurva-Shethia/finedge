// ============================================================
// Transaction Controller
// Handles HTTP requests for transaction CRUD and summaries
// ============================================================

const transactionService = require('../services/transactionService');
const { generateSavingTips } = require('../utils/aiHelper');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /transactions
 * Create a new transaction
 */
const createTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.createTransaction(req.user.userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Transaction created successfully',
    data: { transaction },
  });
});

/**
 * GET /transactions
 * Get all transactions with optional filters
 * Query params: type, category, startDate, endDate, page, limit
 */
const getTransactions = asyncHandler(async (req, res) => {
  const result = await transactionService.getTransactions(req.user.userId, req.query);

  res.status(200).json({
    success: true,
    data: result,
  });
});

/**
 * GET /transactions/:id
 * Get a single transaction by ID
 */
const getTransactionById = asyncHandler(async (req, res) => {
  const transaction = await transactionService.getTransactionById(
    req.user.userId,
    req.params.id
  );

  res.status(200).json({
    success: true,
    data: { transaction },
  });
});

/**
 * PATCH /transactions/:id
 * Update an existing transaction
 */
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.updateTransaction(
    req.user.userId,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Transaction updated successfully',
    data: { transaction },
  });
});

/**
 * DELETE /transactions/:id
 * Delete a transaction
 */
const deleteTransaction = asyncHandler(async (req, res) => {
  await transactionService.deleteTransaction(req.user.userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully',
  });
});

/**
 * GET /summary
 * Get income-expense summary with analytics and AI tips
 * Query params: startDate, endDate
 */
const getSummary = asyncHandler(async (req, res) => {
  const result = await transactionService.getSummary(req.user.userId, req.query);

  // Generate AI saving tips based on summary
  const savingTips = generateSavingTips(result.summary, result.expensesByCategory);

  res.status(200).json({
    success: true,
    data: {
      ...result,
      savingTips,
    },
  });
});

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
