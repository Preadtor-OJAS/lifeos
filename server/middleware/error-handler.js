/**
 * Centralized error-handling middleware.
 * Catches all errors passed via next(error) and returns a consistent JSON response.
 */
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let code = err.code || 'INTERNAL_ERROR';

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(', ');
  }

  // Handle Mongoose CastError (invalid ObjectId, type conversion)
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_FORMAT';
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Handle duplicate key error (MongoDB 11000)
  if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    message = 'Duplicate key error';
  }

  // Log the error on the server (without exposing secrets)
  console.error(`[Error] ${req.method} ${req.originalUrl} — ${statusCode} ${code}: ${message}`);

  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      message,
      code,
    },
  });
}

/**
 * 404 Not Found middleware.
 * Catches requests that don't match any defined route.
 */
export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Not found: ${req.method} ${req.originalUrl}`,
    error: {
      message: `Not found: ${req.method} ${req.originalUrl}`,
      code: 'NOT_FOUND',
    },
  });
}
