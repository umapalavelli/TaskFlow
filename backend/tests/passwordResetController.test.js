import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../models/User.js';
import { forgotPassword } from '../controllers/authController.js';

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('forgot-password returns a generic response and never waits on account lookup', async () => {
  const smtpEnvironment = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    SMTP_FROM: process.env.SMTP_FROM
  };
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'placeholder-user',
    SMTP_PASSWORD: 'placeholder-password',
    SMTP_FROM: 'TaskFlow <no-reply@example.com>'
  });

  const originalFindOne = User.findOne;
  let lookupCompleted = false;
  User.findOne = () => ({
    select: async () => {
      await new Promise(resolve => setTimeout(resolve, 25));
      lookupCompleted = true;
      return null;
    }
  });

  try {
    const res = createResponse();
    await forgotPassword(
      { body: { email: 'unknown@example.com' } },
      res,
      error => { throw error; }
    );
    assert.equal(res.statusCode, 202);
    assert.deepEqual(res.body, {
      message: 'If an account exists for this email, a password reset link will be sent.'
    });
    assert.equal(lookupCompleted, false);

    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(lookupCompleted, true);
  } finally {
    User.findOne = originalFindOne;
    for (const [key, value] of Object.entries(smtpEnvironment)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('forgot-password rejects malformed email input', async () => {
  const res = createResponse();
  await forgotPassword(
    { body: { email: 'not-an-email' } },
    res,
    error => { throw error; }
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.code, 'VALIDATION_ERROR');
});
