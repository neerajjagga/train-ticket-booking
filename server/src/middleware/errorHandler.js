import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const notFound = (req, _res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

const DUPLICATE_MESSAGES = {
  email: 'Email is already registered',
  trainNo: 'That train number already exists',
  pnr: 'A booking with that PNR already exists'
};

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      path: item.path,
      message: item.message
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0];
    statusCode = 409;
    message = DUPLICATE_MESSAGES[field] || `A record with that ${field || 'value'} already exists`;
  } else if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid or expired session. Please log in again.';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON request body';
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  const body = { message };
  if (Array.isArray(errors) && errors.length > 0) body.errors = errors;
  if (statusCode >= 500 && !env.isProd) body.stack = err.stack;

  res.status(statusCode).json(body);
}
