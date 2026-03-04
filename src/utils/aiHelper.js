// ============================================================
// AI Helper Utility
// Provides keyword-based auto-categorization for expenses
// and spending-based saving tips
// ============================================================

/**
 * Keyword-to-category mapping for auto-categorization
 */
const CATEGORY_KEYWORDS = {
  food: ['restaurant', 'cafe', 'coffee', 'lunch', 'dinner', 'breakfast', 'pizza', 'burger', 'grocery', 'groceries', 'food', 'meal', 'snack', 'uber eats', 'doordash', 'swiggy', 'zomato'],
  transport: ['uber', 'lyft', 'taxi', 'cab', 'bus', 'train', 'metro', 'fuel', 'gas', 'petrol', 'diesel', 'parking', 'toll', 'flight', 'airline', 'ola'],
  utilities: ['electricity', 'electric', 'water', 'internet', 'wifi', 'phone', 'mobile', 'broadband', 'gas bill', 'utility'],
  entertainment: ['movie', 'netflix', 'spotify', 'concert', 'game', 'gaming', 'subscription', 'streaming', 'hulu', 'disney', 'prime video', 'youtube'],
  shopping: ['amazon', 'flipkart', 'clothes', 'shoes', 'electronics', 'gadget', 'mall', 'store', 'purchase', 'online shopping'],
  health: ['doctor', 'hospital', 'medicine', 'pharmacy', 'gym', 'fitness', 'yoga', 'medical', 'dentist', 'health', 'insurance'],
  education: ['book', 'course', 'tuition', 'school', 'college', 'university', 'udemy', 'coursera', 'training', 'workshop'],
  rent: ['rent', 'housing', 'apartment', 'lease', 'mortgage'],
  salary: ['salary', 'paycheck', 'wage', 'income', 'pay'],
  investment: ['stock', 'mutual fund', 'investment', 'dividend', 'interest', 'crypto', 'bitcoin', 'trading'],
  freelance: ['freelance', 'consulting', 'contract', 'project payment', 'gig'],
  other: [],
};

/**
 * Auto-categorize a transaction based on description keywords
 * @param {string} description - Transaction description
 * @returns {string} suggested category
 */
const autoCategorize = (description) => {
  if (!description) return 'other';

  const lowerDesc = description.toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (category === 'other') continue;
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        return category;
      }
    }
  }

  return 'other';
};

/**
 * Generate saving tips based on spending patterns
 * @param {object} summary - { totalIncome, totalExpenses, balance }
 * @param {Array} categoryBreakdown - [{ category, total, percentage }]
 * @returns {Array} array of tip strings
 */
const generateSavingTips = (summary, categoryBreakdown) => {
  const tips = [];

  // Tip based on savings ratio
  if (summary.totalIncome > 0) {
    const savingsRatio = (summary.balance / summary.totalIncome) * 100;

    if (savingsRatio < 10) {
      tips.push(
        '⚠️ Your savings rate is below 10%. Aim to save at least 20% of your income.'
      );
    } else if (savingsRatio < 20) {
      tips.push(
        '💡 Good start! Try to increase your savings rate from ' +
          `${savingsRatio.toFixed(1)}% to at least 20%.`
      );
    } else {
      tips.push(
        `✅ Great job! You're saving ${savingsRatio.toFixed(1)}% of your income.`
      );
    }
  }

  // Tip based on overspending in specific categories
  if (summary.balance < 0) {
    tips.push(
      '🚨 You are spending more than you earn! Review your expenses immediately.'
    );
  }

  // Category-specific tips
  categoryBreakdown.forEach(({ category, percentage }) => {
    if (category === 'food' && percentage > 30) {
      tips.push(
        `🍕 Food expenses are ${percentage}% of your spending. Consider cooking at home more.`
      );
    }
    if (category === 'entertainment' && percentage > 15) {
      tips.push(
        `🎬 Entertainment is ${percentage}% of your spending. Review subscriptions for unused ones.`
      );
    }
    if (category === 'shopping' && percentage > 25) {
      tips.push(
        `🛍️ Shopping is ${percentage}% of your spending. Try a 24-hour rule before impulse purchases.`
      );
    }
    if (category === 'transport' && percentage > 20) {
      tips.push(
        `🚗 Transport costs are ${percentage}% of spending. Consider carpooling or public transit.`
      );
    }
  });

  // General tips if no specific issues
  if (tips.length <= 1) {
    tips.push('💰 Set up automatic transfers to a savings account on payday.');
    tips.push('📊 Track your expenses daily to stay aware of spending patterns.');
  }

  return tips;
};

/**
 * Get all available categories
 * @returns {string[]} array of category names
 */
const getAvailableCategories = () => {
  return Object.keys(CATEGORY_KEYWORDS);
};

module.exports = {
  autoCategorize,
  generateSavingTips,
  getAvailableCategories,
  CATEGORY_KEYWORDS,
};
