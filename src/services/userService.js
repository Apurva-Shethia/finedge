// ============================================================
// User Service
// Business logic for user registration and authentication
// ============================================================

const User = require('../models/userModel');
const { ValidationError, NotFoundError, UnauthorizedError, ConflictError } = require('../utils/customErrors');

/**
 * Register a new user
 * @param {object} userData - { name, email, password }
 * @returns {object} { user, token }
 */
const registerUser = async ({ name, email, password }) => {
  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = user.generateAuthToken();

  return { user, token };
};

/**
 * Login an existing user
 * @param {object} credentials - { email, password }
 * @returns {object} { user, token }
 */
const loginUser = async ({ email, password }) => {
  // Include password field explicitly (excluded by default)
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const token = user.generateAuthToken();

  return { user, token };
};

/**
 * Get user by ID
 * @param {string} userId
 * @returns {object} user
 */
const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }
  return user;
};

/**
 * Update user preferences
 * @param {string} userId
 * @param {object} updates - fields to update
 * @returns {object} updated user
 */
const updateUser = async (userId, updates) => {
  // Prevent password update through this method
  delete updates.password;
  delete updates.email;

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new NotFoundError('User');
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getUserById,
  updateUser,
};
