// ============================================================
// Budget Controller
// Handles HTTP requests for budget CRUD operations
// ============================================================

const budgetService = require('../services/budgetService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /budgets
 * Create a new monthly budget
 */
const createBudget = asyncHandler(async (req, res) => {
  const budget = await budgetService.createBudget(req.user.userId, req.body);

  res.status(201).json({
    success: true,
    message: 'Budget created successfully',
    data: { budget },
  });
});

/**
 * GET /budgets
 * Get all budgets for the authenticated user
 */
const getBudgets = asyncHandler(async (req, res) => {
  const budgets = await budgetService.getBudgets(req.user.userId);

  res.status(200).json({
    success: true,
    data: { budgets, count: budgets.length },
  });
});

/**
 * GET /budgets/:id
 * Get a single budget by ID
 */
const getBudgetById = asyncHandler(async (req, res) => {
  const budget = await budgetService.getBudgetById(req.user.userId, req.params.id);

  res.status(200).json({
    success: true,
    data: { budget },
  });
});

/**
 * PATCH /budgets/:id
 * Update a budget
 */
const updateBudget = asyncHandler(async (req, res) => {
  const budget = await budgetService.updateBudget(
    req.user.userId,
    req.params.id,
    req.body
  );

  res.status(200).json({
    success: true,
    message: 'Budget updated successfully',
    data: { budget },
  });
});

/**
 * DELETE /budgets/:id
 * Delete a budget
 */
const deleteBudget = asyncHandler(async (req, res) => {
  await budgetService.deleteBudget(req.user.userId, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Budget deleted successfully',
  });
});

/**
 * GET /budgets/:id/comparison
 * Get budget vs actual spending comparison
 */
const getBudgetComparison = asyncHandler(async (req, res) => {
  const budget = await budgetService.getBudgetById(req.user.userId, req.params.id);
  const comparison = await budgetService.getBudgetComparison(
    req.user.userId,
    budget.month
  );

  res.status(200).json({
    success: true,
    data: { comparison },
  });
});

module.exports = {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getBudgetComparison,
};
