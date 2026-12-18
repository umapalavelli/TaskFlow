import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler, notFound, sendError } from '../middleware/errors.js';

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('sendError returns a consistent JSON error shape', () => {
  const res = createResponse();
  sendError(res, 400, 'VALIDATION_ERROR', 'Invalid input');
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { message: 'Invalid input', code: 'VALIDATION_ERROR' });
});

test('notFound returns 404 with a stable code', () => {
  const res = createResponse();
  notFound({ method: 'GET', originalUrl: '/api/missing' }, res);
  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, 'NOT_FOUND');
  assert.equal(res.body.message, 'Route not found: GET /api/missing');
});

test('Mongoose validation errors return 400', () => {
  const res = createResponse();
  const error = {
    name: 'ValidationError',
    errors: {
      title: { message: 'Title is required' }
    }
  };
  errorHandler(error, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'VALIDATION_ERROR');
});

test('MongoDB duplicate-key errors return 409', () => {
  const res = createResponse();
  errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, res, () => {});
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'DUPLICATE_RESOURCE');
  assert.equal(res.body.message, 'An account with this email already exists');
});

test('invalid MongoDB ObjectId errors return 400', () => {
  const res = createResponse();
  errorHandler({ name: 'CastError' }, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'INVALID_RESOURCE_ID');
});

test('401 and 403 statuses use stable error codes', () => {
  const unauthorized = createResponse();
  errorHandler({ statusCode: 401, message: 'Invalid or expired token' }, {}, unauthorized, () => {});
  assert.equal(unauthorized.statusCode, 401);
  assert.equal(unauthorized.body.code, 'UNAUTHORIZED');

  const forbidden = createResponse();
  errorHandler({ statusCode: 403, message: 'Access denied' }, {}, forbidden, () => {});
  assert.equal(forbidden.statusCode, 403);
  assert.equal(forbidden.body.code, 'FORBIDDEN');
});

test('404 middleware errors use a stable code', () => {
  const res = createResponse();
  errorHandler({ statusCode: 404, message: 'Task not found' }, {}, res, () => {});
  assert.equal(res.statusCode, 404);
  assert.equal(res.body.code, 'NOT_FOUND');
});

test('500 responses hide internal details', () => {
  const res = createResponse();
  const originalError = console.error;
  console.error = () => {};
  try {
    errorHandler(
      { stack: 'mongodb://user:password@internal-host/database' },
      {},
      res,
      () => {}
    );
  } finally {
    console.error = originalError;
  }
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.code, 'INTERNAL_SERVER_ERROR');
  assert.equal(res.body.message, 'Internal server error');
  assert.equal(JSON.stringify(res.body).includes('password'), false);
  assert.equal(JSON.stringify(res.body).includes('stack'), false);
});
