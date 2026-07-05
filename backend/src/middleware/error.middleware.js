const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

/**
 * Converts known third-party/Mongoose errors into our ApiError shape
 * so the response format stays consistent regardless of error source.
 */
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return ApiError.badRequest('Validation failed', errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return ApiError.conflict(`${field ? `${field} ` : ''}already exists`);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return ApiError.unauthorized('Invalid token');
  }
  if (err.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Token expired');
  }

  // Fallback: unknown/unexpected error
  return ApiError.internal(env.NODE_ENV === 'production' ? 'Something went wrong' : err.message);
};

/**
 * Express global error-handling middleware. Must be registered last,
 * after all routes, with 4 arguments so Express recognizes it as an
 * error handler.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const error = normalizeError(err);

  // Operational errors (bad input, not-found, auth failures) are
  // expected traffic noise — log at `warn`. Anything else is a bug
  // and should be logged at `error` with the full stack, in every
  // environment, so production issues are actually visible in logs.
  const logLevel = error.isOperational ? 'warn' : 'error';
  logger[logLevel](
    `${req.method} ${req.originalUrl} -> ${error.statusCode} ${error.message}` +
      (!error.isOperational ? `\n${err.stack}` : '')
  );

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors && error.errors.length > 0 ? error.errors : undefined,
    ...(env.NODE_ENV !== 'production' && { stack: err.stack }),
  };

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
