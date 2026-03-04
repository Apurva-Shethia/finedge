// ============================================================
// Budget Routes
// ============================================================

const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budgetController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateBudget } = require('../middleware/validator');

// All budget routes require authentication
router.use(authMiddleware);

router.post('/', validateBudget, budgetController.createBudget);
router.get('/', budgetController.getBudgets);
router.get('/:id', budgetController.getBudgetById);
router.patch('/:id', budgetController.updateBudget);
router.delete('/:id', budgetController.deleteBudget);
router.get('/:id/comparison', budgetController.getBudgetComparison);

module.exports = router;
