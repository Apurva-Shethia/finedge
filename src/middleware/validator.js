// ============================================================
// Validator Middleware
// Validates incoming request bodies for key endpoints
// ============================================================

const { ValidationError } = require('../utils/customErrors');

/**
 * Validate user registration input
 */
const validateUserRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters');
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('A valid email address is required');
  }

  if (!password || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters');
  }

  if (errors.length > 0) {
    return next(new ValidationError(errors.join(', ')));
  }

  next();
};

/**
 * Validate user login input
 */
const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('A valid email address is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return next(new ValidationError(errors.join(', ')));
  }

  next();
};

/**
 * Validate transaction input (create)
 */
const validateTransaction = (req, res, next) => {
  const { type, amount } = req.body;
  const errors = [];

  if (!type || !['income', 'expense'].includes(type)) {
    errors.push('Type is required and must be "income" or "expense"');
  }

  if (amount === undefined || amount === null) {
    errors.push('Amount is required');
  } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
    errors.push('Amount must be a positive number');
  }

  if (errors.length > 0) {
    return next(new ValidationError(errors.join(', ')));
  }

  next();
};

/**
 * Validate budget input (create)
 */
const validateBudget = (req, res, next) => {
  const { month, incomeGoal, expenseLimit, savingsTarget } = req.body;
  const errors = [];

  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    errors.push('Month is required (format: YYYY-MM)');
  }

  if (incomeGoal === undefined || isNaN(Number(incomeGoal)) || Number(incomeGoal) < 0) {
    errors.push('Income goal is required and must be a non-negative number');
  }

  if (expenseLimit === undefined || isNaN(Number(expenseLimit)) || Number(expenseLimit) < 0) {
    errors.push('Expense limit is required and must be a non-negative number');
  }

  if (savingsTarget === undefined || isNaN(Number(savingsTarget)) || Number(savingsTarget) < 0) {
    errors.push('Savings target is required and must be a non-negative number');
  }

  if (errors.length > 0) {
    return next(new ValidationError(errors.join(', ')));
  }

  next();
};

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateTransaction,
  validateBudget,
};
