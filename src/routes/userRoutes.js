// ============================================================
// User Routes
// ============================================================

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validator');

// Public routes
router.post('/', validateUserRegistration, userController.register);
router.post('/login', validateUserLogin, userController.login);

// Protected routes
router.get('/me', authMiddleware, userController.getProfile);
router.patch('/me', authMiddleware, userController.updateProfile);

module.exports = router;
