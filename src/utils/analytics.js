// ============================================================
// Analytics Utility
// Provides helper functions for income/expense summaries,
// category breakdowns, and monthly trends
// ============================================================

/**
 * Calculate total income, total expenses, and net balance
 * @param {Array} transactions - Array of transaction objects
 * @returns {object} { totalIncome, totalExpenses, balance }
 */
const calculateSummary = (transactions) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    balance: Math.round((totalIncome - totalExpenses) * 100) / 100,
  };
};

/**
 * Group transactions by category and sum amounts
 * @param {Array} transactions
 * @param {string} [type] - Optional: filter by 'income' or 'expense'
 * @returns {Array} [{ category, total, count, percentage }]
 */
const getByCategory = (transactions, type) => {
  const filtered = type ? transactions.filter((t) => t.type === type) : transactions;
  const grandTotal = filtered.reduce((sum, t) => sum + t.amount, 0);

  const categoryMap = {};
  filtered.forEach((t) => {
    if (!categoryMap[t.category]) {
      categoryMap[t.category] = { total: 0, count: 0 };
    }
    categoryMap[t.category].total += t.amount;
    categoryMap[t.category].count += 1;
  });

  return Object.entries(categoryMap)
    .map(([category, data]) => ({
      category,
      total: Math.round(data.total * 100) / 100,
      count: data.count,
      percentage: grandTotal > 0 ? Math.round((data.total / grandTotal) * 10000) / 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
};

/**
 * Generate monthly trend data
 * @param {Array} transactions
 * @returns {Array} [{ month, income, expenses, net }]
 */
const getMonthlyTrends = (transactions) => {
  const monthMap = {};

  transactions.forEach((t) => {
    const date = new Date(t.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthMap[monthKey]) {
      monthMap[monthKey] = { income: 0, expenses: 0 };
    }

    if (t.type === 'income') {
      monthMap[monthKey].income += t.amount;
    } else {
      monthMap[monthKey].expenses += t.amount;
    }
  });

  return Object.entries(monthMap)
    .map(([month, data]) => ({
      month,
      income: Math.round(data.income * 100) / 100,
      expenses: Math.round(data.expenses * 100) / 100,
      net: Math.round((data.income - data.expenses) * 100) / 100,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
};

/**
 * Filter transactions by date range
 * @param {Array} transactions
 * @param {string} startDate - ISO date string
 * @param {string} endDate - ISO date string
 * @returns {Array} filtered transactions
 */
const filterByDateRange = (transactions, startDate, endDate) => {
  const start = startDate ? new Date(startDate) : new Date(0);
  const end = endDate ? new Date(endDate) : new Date();
  end.setHours(23, 59, 59, 999);

  return transactions.filter((t) => {
    const date = new Date(t.date);
    return date >= start && date <= end;
  });
};

/**
 * Filter transactions by category
 * @param {Array} transactions
 * @param {string} category
 * @returns {Array} filtered transactions
 */
const filterByCategory = (transactions, category) => {
  return transactions.filter(
    (t) => t.category.toLowerCase() === category.toLowerCase()
  );
};

module.exports = {
  calculateSummary,
  getByCategory,
  getMonthlyTrends,
  filterByDateRange,
  filterByCategory,
};
