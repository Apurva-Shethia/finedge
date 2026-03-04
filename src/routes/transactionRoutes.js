// ============================================================
// Transaction Routes
// ============================================================

const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateTransaction } = require('../middleware/validator');

// All transaction routes require authentication
router.use(authMiddleware);

// CRUD endpoints
router.post('/', validateTransaction, transactionController.createTransaction);
router.get('/', transactionController.getTransactions);
router.get('/:id', transactionController.getTransactionById);
router.patch('/:id', transactionController.updateTransaction);
router.delete('/:id', transactionController.deleteTransaction);

module.exports = router;
