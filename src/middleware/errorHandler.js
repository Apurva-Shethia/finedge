// ============================================================
// Global Error Handler Middleware
// Must have 4 parameters (err, req, res, next) to be recognized
// as an error handler by Express. Must be registered last.
// ============================================================

const { AppError } = require('../utils/customErrors');

const errorHandler = (err, req, res, next) => {
  // Default error values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let status = err.status || 'error';

  // Handle Mongoose validation errors (has err.errors object on Mongoose errors)
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    status = 'fail';
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(', ');
  }

  // Handle Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    status = 'fail';
    const field = Object.keys(err.keyValue)[0];
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // Handle Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    status = 'fail';
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    status = 'fail';
    message = 'Invalid token. Please login again.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    status = 'fail';
    message = 'Token expired. Please login again.';
  }

  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('[Error]', err);
  }

  const response = {
    success: false,
    status,
    message,
  };

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
