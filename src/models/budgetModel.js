// ============================================================
// Budget Model - Mongoose Schema
// Represents monthly budget goals and savings targets
// ============================================================

const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    month: {
      type: String,
      required: [true, 'Month is required (format: YYYY-MM)'],
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be in YYYY-MM format'],
    },
    incomeGoal: {
      type: Number,
      required: [true, 'Income goal is required'],
      min: [0, 'Income goal cannot be negative'],
    },
    expenseLimit: {
      type: Number,
      required: [true, 'Expense limit is required'],
      min: [0, 'Expense limit cannot be negative'],
    },
    savingsTarget: {
      type: Number,
      required: [true, 'Savings target is required'],
      min: [0, 'Savings target cannot be negative'],
    },
    categories: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one budget per user per month
budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

// Remove __v from JSON output
budgetSchema.methods.toJSON = function () {
  const budget = this.toObject();
  delete budget.__v;
  return budget;
};

const Budget = mongoose.model('Budget', budgetSchema);

module.exports = Budget;
