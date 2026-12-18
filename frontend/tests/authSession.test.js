import test from 'node:test';
import assert from 'node:assert/strict';
import { clearExpiredSession, isAuthEndpoint, shouldHandleUnauthorized } from '../src/services/authSession.js';

test('expired protected 401 is handled', () => {
  assert.equal(shouldHandleUnauthorized(401, '/tasks'), true);
});

test('invalid token me request is handled', () => {
  assert.equal(shouldHandleUnauthorized(401, '/auth/me'), true);
});

test('login and registration 401 responses do not trigger session handling', () => {
  assert.equal(isAuthEndpoint('/auth/login'), true);
  assert.equal(isAuthEndpoint('/auth/register'), true);
  assert.equal(shouldHandleUnauthorized(401, '/auth/login'), false);
  assert.equal(shouldHandleUnauthorized(401, '/auth/register'), false);
});

test('normal API responses and other errors are not 401 handling', () => {
  assert.equal(shouldHandleUnauthorized(200, '/tasks'), false);
  assert.equal(shouldHandleUnauthorized(400, '/tasks'), false);
  assert.equal(shouldHandleUnauthorized(500, '/tasks'), false);
});

test('expired session clears token, notifies context, and redirects', () => {
  let removed = false;
  let notified = false;
  let redirect = null;
  const mockWindow = {
    localStorage: {
      removeItem(key) {
        if (key === 'taskflow_token') removed = true;
      }
    },
    dispatchEvent(event) {
      notified = event.type === 'taskflow:unauthorized';
    },
    location: {
      pathname: '/',
      replace(path) {
        redirect = path;
      }
    }
  };
  clearExpiredSession(mockWindow);
  assert.equal(removed, true);
  assert.equal(notified, true);
  assert.equal(redirect, '/login');
});

test('login and registration pages do not enter redirect loops', () => {
  for (const pathname of ['/login', '/register']) {
    let redirect = null;
    const mockWindow = {
      localStorage: { removeItem() {} },
      dispatchEvent() {},
      location: {
        pathname,
        replace(path) {
          redirect = path;
        }
      }
    };
    clearExpiredSession(mockWindow);
    assert.equal(redirect, null);
  }
});
