// ============================================================
// Auth Middleware
// Verifies JWT Bearer token and attaches user info to request
// ============================================================

const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../utils/customErrors');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Access denied. No token provided.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, email, iat, exp }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired. Please login again.'));
    }
    return next(new UnauthorizedError('Invalid token.'));
  }
};

module.exports = authMiddleware;
