export function sendError(res, status, code, message) {
  return res.status(status).json({ message, code });
}

export function notFound(req, res) {
  return sendError(res, 404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map(error => error.message)
      .join(', ');
    return sendError(res, 400, 'VALIDATION_ERROR', message);
  }

  if (err.code === 11000) {
    const duplicateField = err.keyPattern ? Object.keys(err.keyPattern)[0] : null;
    const message = duplicateField === 'email'
      ? 'An account with this email already exists'
      : 'A resource with the same unique value already exists';
    return sendError(res, 409, 'DUPLICATE_RESOURCE', message);
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, 'INVALID_RESOURCE_ID', 'Invalid resource identifier');
  }

  const status = err.statusCode || err.status || 500;
  if (status === 401) {
    return sendError(res, 401, 'UNAUTHORIZED', err.message || 'Authentication required');
  }
  if (status === 403) {
    return sendError(res, 403, 'FORBIDDEN', err.message || 'You do not have permission to perform this action');
  }
  if (status === 404) {
    return sendError(res, 404, 'NOT_FOUND', err.message || 'Resource not found');
  }
  if (status >= 400 && status < 500) {
    return sendError(res, status, 'BAD_REQUEST', err.message || 'Invalid request');
  }

  console.error(err.stack || err);
  return sendError(res, 500, 'INTERNAL_SERVER_ERROR', 'Internal server error');
}
