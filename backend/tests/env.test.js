import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnvironment } from '../config/env.js';

const requiredEnvironment = {
  MONGO_URI: 'mongodb://127.0.0.1:27017/taskflow',
  JWT_SECRET: 'test-secret-with-more-than-thirty-two-characters',
  PORT: '5000'
};

test('SMTP settings remain optional for existing local development', () => {
  assert.deepEqual(validateEnvironment(requiredEnvironment), { valid: true });
});

test('partial SMTP configuration is rejected without echoing values', () => {
  const result = validateEnvironment({
    ...requiredEnvironment,
    SMTP_HOST: 'smtp.example.com',
    SMTP_PASSWORD: 'do-not-echo-this'
  });
  assert.equal(result.valid, false);
  assert.match(result.message, /Incomplete SMTP configuration/);
  assert.equal(result.message.includes('do-not-echo-this'), false);
});

test('complete SMTP settings are accepted', () => {
  const result = validateEnvironment({
    ...requiredEnvironment,
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'placeholder-user',
    SMTP_PASSWORD: 'placeholder-password',
    SMTP_FROM: 'TaskFlow <no-reply@example.com>'
  });
  assert.deepEqual(result, { valid: true });
});

test('invalid SMTP port and transport security mode are rejected', () => {
  const smtp = {
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'placeholder-user',
    SMTP_PASSWORD: 'placeholder-password',
    SMTP_FROM: 'TaskFlow <no-reply@example.com>'
  };
  assert.equal(validateEnvironment({ ...requiredEnvironment, ...smtp, SMTP_PORT: '0' }).valid, false);
  assert.equal(validateEnvironment({ ...requiredEnvironment, ...smtp, SMTP_SECURE: 'yes' }).valid, false);
});
