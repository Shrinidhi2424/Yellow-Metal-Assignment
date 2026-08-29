/**
 * Centralized Express Error Handler
 * Standardizes error responses across all endpoints.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let errorCode = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected server error occurred';

  // Handle malformed JSON body parse errors from express.json()
  if (err instanceof SyntaxError && (err.status === 400 || err.statusCode === 400) && 'body' in err) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Malformed JSON payload in request body';
  }

  // Handle Mongoose Validation Errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
  }

  // Handle Mongoose CastError
  if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
  }

  // Handle MongoDB Duplicate Key (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    errorCode = 'DUPLICATE_LEAD';
    message = 'A record with duplicate unique identifier already exists';
  }

  const response = {
    success: false,
    error: {
      code: errorCode,
      message: message,
    },
  };

  if (err.field) {
    response.error.field = err.field;
  }

  if (err.details) {
    response.error.details = err.details;
  }

  // Include stack trace only in non-production environments when debug is needed for 500 errors
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
