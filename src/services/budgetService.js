// ============================================================
// Budget Service
// Business logic for budget CRUD operations
// ============================================================

const Budget = require('../models/budgetModel');
const Transaction = require('../models/transactionModel');
const analytics = require('../utils/analytics');
const { NotFoundError, ConflictError } = require('../utils/customErrors');

/**
 * Create a new monthly budget
 * @param {string} userId
 * @param {object} data - { month, incomeGoal, expenseLimit, savingsTarget, categories }
 * @returns {object} created budget
 */
const createBudget = async (userId, data) => {
  // Check for existing budget for same month
  const existing = await Budget.findOne({ userId, month: data.month });
  if (existing) {
    throw new ConflictError(`Budget for ${data.month} already exists`);
  }

  const budget = await Budget.create({ userId, ...data });
  return budget;
};

/**
 * Get all budgets for a user
 * @param {string} userId
 * @returns {Array} budgets sorted by month descending
 */
const getBudgets = async (userId) => {
  const budgets = await Budget.find({ userId })
    .sort({ month: -1 })
    .lean();
  return budgets;
};

/**
 * Get a single budget by ID
 * @param {string} userId
 * @param {string} budgetId
 * @returns {object} budget
 */
const getBudgetById = async (userId, budgetId) => {
  const budget = await Budget.findOne({ _id: budgetId, userId }).lean();
  if (!budget) {
    throw new NotFoundError('Budget');
  }
  return budget;
};

/**
 * Update a budget
 * @param {string} userId
 * @param {string} budgetId
 * @param {object} updates
 * @returns {object} updated budget
 */
const updateBudget = async (userId, budgetId, updates) => {
  delete updates.userId;

  const budget = await Budget.findOneAndUpdate(
    { _id: budgetId, userId },
    updates,
    { new: true, runValidators: true }
  );

  if (!budget) {
    throw new NotFoundError('Budget');
  }

  return budget;
};

/**
 * Delete a budget
 * @param {string} userId
 * @param {string} budgetId
 * @returns {object} deleted budget
 */
const deleteBudget = async (userId, budgetId) => {
  const budget = await Budget.findOneAndDelete({ _id: budgetId, userId });
  if (!budget) {
    throw new NotFoundError('Budget');
  }
  return budget;
};

/**
 * Get budget vs actual spending comparison for a month
 * @param {string} userId
 * @param {string} month - YYYY-MM format
 * @returns {object} budget comparison data
 */
const getBudgetComparison = async (userId, month) => {
  const budget = await Budget.findOne({ userId, month }).lean();
  if (!budget) {
    throw new NotFoundError('Budget');
  }

  // Get actual transactions for the month
  const [year, mon] = month.split('-');
  const startDate = new Date(year, parseInt(mon) - 1, 1);
  const endDate = new Date(year, parseInt(mon), 0, 23, 59, 59);

  const transactions = await Transaction.find({
    userId,
    date: { $gte: startDate, $lte: endDate },
  }).lean();

  const summary = analytics.calculateSummary(transactions);
  const byCategory = analytics.getByCategory(transactions, 'expense');

  return {
    budget: {
      month: budget.month,
      incomeGoal: budget.incomeGoal,
      expenseLimit: budget.expenseLimit,
      savingsTarget: budget.savingsTarget,
    },
    actual: {
      income: summary.totalIncome,
      expenses: summary.totalExpenses,
      savings: summary.balance,
    },
    variance: {
      income: summary.totalIncome - budget.incomeGoal,
      expenses: budget.expenseLimit - summary.totalExpenses,
      savings: summary.balance - budget.savingsTarget,
    },
    categoryBreakdown: byCategory,
  };
};

module.exports = {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getBudgetComparison,
};
