import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';

const TOKEN_TTL_MS = 15 * 60 * 1000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function createPasswordResetToken() {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
}

export function hashPasswordResetToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function issuePasswordReset({ email, User, sendEmail, clientUrl, now = Date.now }) {
  const user = await User.findOne({ email }).select('_id email');
  if (!user) return;

  const { token, tokenHash } = createPasswordResetToken();
  const expiresAt = new Date(now() + TOKEN_TTL_MS);
  await User.updateOne(
    { _id: user._id },
    { $set: { passwordResetTokenHash: tokenHash, passwordResetExpires: expiresAt } }
  );

  const resetUrl = new URL('/reset-password', clientUrl);
  resetUrl.searchParams.set('token', token);
  await sendEmail({
    to: user.email,
    resetUrl: resetUrl.toString()
  });
}

export async function completePasswordReset({ token, password, User, now = Date.now }) {
  if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) return false;
  if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password, 'utf8') > 72) return false;

  const passwordHash = await bcrypt.hash(password, 12);
  const updatedUser = await User.findOneAndUpdate(
    {
      passwordResetTokenHash: hashPasswordResetToken(token),
      passwordResetExpires: { $gt: new Date(now()) }
    },
    {
      $set: { password: passwordHash },
      $unset: { passwordResetTokenHash: 1, passwordResetExpires: 1 }
    },
    { new: true, runValidators: true }
  );

  return Boolean(updatedUser);
}
