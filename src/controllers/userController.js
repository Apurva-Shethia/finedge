// ============================================================
// User Controller
// Handles HTTP requests and responses for user routes
// Delegates all business logic to userService
// ============================================================

const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * POST /users
 * Register a new user
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { user, token } = await userService.registerUser({ name, email, password });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: { user, token },
  });
});

/**
 * POST /users/login
 * Login an existing user
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await userService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token },
  });
});

/**
 * GET /users/me
 * Get authenticated user's profile
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.user.userId);

  res.status(200).json({
    success: true,
    data: { user },
  });
});

/**
 * PATCH /users/me
 * Update authenticated user's preferences
 */
const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.user.userId, req.body);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
