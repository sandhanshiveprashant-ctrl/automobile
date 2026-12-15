import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import logger from '../utils/logger.js';
import env from '../config/env.js';

/** 404 catch-all — no route matched. */
export const notFound = (req, res, next) =>
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));

/**
 * Central error handler — translates mongoose / jwt / multer errors
 * into the ApiError shape and answers with the success envelope.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid value for '${err.path}': ${err.value}`);
  } else if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    error = ApiError.badRequest('Validation failed', details);
  } else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = ApiError.conflict(`Duplicate value for ${field}`);
  } else if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid token');
  } else if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expired');
  } else if (err.name === 'MulterError') {
    error = ApiError.badRequest(`Upload error: ${err.message}`);
  }

  const status = error.statusCode || 500;
  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} →`, err);
  else logger.warn(`${req.method} ${req.originalUrl} → ${status} ${error.message}`);

  res.status(status).json({
    success: false,
    message: error.isOperational ? error.message : 'Internal server error',
    details: error.details || undefined,
    ...(env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};

export default errorHandler;
