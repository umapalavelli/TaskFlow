import test from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import {
  completePasswordReset,
  hashPasswordResetToken,
  issuePasswordReset
} from '../services/passwordReset.js';
import { smtpTransportOptions } from '../services/email.js';

function createUserModel(user) {
  return {
    findOne() {
      return { select: async () => user };
    },
    async updateOne(filter, update) {
      if (!user || String(user._id) !== String(filter._id)) return { matchedCount: 0 };
      Object.assign(user, update.$set);
      return { matchedCount: 1 };
    },
    async findOneAndUpdate(filter, update) {
      if (!user
        || user.passwordResetTokenHash !== filter.passwordResetTokenHash
        || !(user.passwordResetExpires > filter.passwordResetExpires.$gt)) {
        return null;
      }

      Object.assign(user, update.$set);
      for (const key of Object.keys(update.$unset)) delete user[key];
      return user;
    }
  };
}

async function issueToken(user, now = Date.now()) {
  let resetUrl;
  await issuePasswordReset({
    email: user.email,
    User: createUserModel(user),
    clientUrl: 'https://taskflow.example/',
    now: () => now,
    sendEmail: async message => {
      resetUrl = message.resetUrl;
      assert.equal(message.to, user.email);
    }
  });
  assert.ok(resetUrl);
  return new URL(resetUrl).searchParams.get('token');
}

test('successful reset stores only a token hash and changes password once', async () => {
  const user = { _id: 'user-id', email: 'person@example.com', password: 'old-hash' };
  const now = Date.now();
  const token = await issueToken(user, now);
  assert.equal(token.length, 43);
  assert.equal(user.passwordResetTokenHash, hashPasswordResetToken(token));
  assert.equal(user.passwordResetTokenHash === token, false);
  assert.equal(user.passwordResetExpires.getTime(), now + 15 * 60 * 1000);

  const updated = await completePasswordReset({
    token,
    password: 'a-new-secret-password',
    User: createUserModel(user),
    now: () => now + 1000
  });
  assert.equal(updated, true);
  assert.equal(await bcrypt.compare('a-new-secret-password', user.password), true);
  assert.equal(user.passwordResetTokenHash, undefined);
  assert.equal(user.passwordResetExpires, undefined);
});

test('invalid token cannot reset password', async () => {
  const user = { _id: 'user-id', email: 'person@example.com', password: 'old-hash' };
  const token = await issueToken(user);
  const updated = await completePasswordReset({
    token: `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`,
    password: 'a-new-secret-password',
    User: createUserModel(user)
  });
  assert.equal(updated, false);
  assert.equal(user.password, 'old-hash');
});

test('expired token cannot reset password', async () => {
  const user = { _id: 'user-id', email: 'person@example.com', password: 'old-hash' };
  const now = Date.now();
  const token = await issueToken(user, now);
  const updated = await completePasswordReset({
    token,
    password: 'a-new-secret-password',
    User: createUserModel(user),
    now: () => now + 15 * 60 * 1000 + 1
  });
  assert.equal(updated, false);
  assert.equal(user.password, 'old-hash');
});

test('reset token cannot be reused after a successful password change', async () => {
  const user = { _id: 'user-id', email: 'person@example.com', password: 'old-hash' };
  const token = await issueToken(user);
  const User = createUserModel(user);
  assert.equal(await completePasswordReset({ token, password: 'a-new-secret-password', User }), true);
  assert.equal(await completePasswordReset({ token, password: 'another-new-password', User }), false);
});

test('unknown account does not send an email or return a reset token', async () => {
  let sent = false;
  await issuePasswordReset({
    email: 'unknown@example.com',
    User: createUserModel(null),
    clientUrl: 'https://taskflow.example',
    sendEmail: async () => {
      sent = true;
    }
  });
  assert.equal(sent, false);
});

test('authenticated SMTP requires STARTTLS unless implicit TLS is enabled', () => {
  const baseConfig = {
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_USER: 'taskflow',
    SMTP_PASSWORD: 'placeholder',
    SMTP_FROM: 'TaskFlow <no-reply@example.com>'
  };
  assert.deepEqual(smtpTransportOptions({ ...baseConfig, SMTP_SECURE: 'false' }), {
    host: 'smtp.example.com',
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user: 'taskflow', pass: 'placeholder' }
  });
  assert.equal(smtpTransportOptions({ ...baseConfig, SMTP_SECURE: 'true' }).requireTLS, false);
});
