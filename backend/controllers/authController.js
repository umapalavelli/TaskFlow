import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendError } from '../middleware/errors.js';
import { completePasswordReset, issuePasswordReset } from '../services/passwordReset.js';
import { isSmtpConfigured, sendPasswordResetEmail } from '../services/email.js';

const createToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = user => ({ id: user._id, name: user.name, email: user.email });

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return sendError(res, 400, 'VALIDATION_ERROR', 'Name, email and password are required');
    if (!/^\S+@\S+\.\S+$/.test(email)) return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid email address');
    if (password.length < 8) return sendError(res, 400, 'VALIDATION_ERROR', 'Password must be at least 8 characters');
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return sendError(res, 409, 'DUPLICATE_RESOURCE', 'An account with this email already exists');
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 400, 'VALIDATION_ERROR', 'Email and password are required');
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return sendError(res, 401, 'UNAUTHORIZED', 'Invalid email or password');
    res.json({ token: createToken(user._id), user: publicUser(user) });
  } catch (error) { next(error); }
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function forgotPassword(req, res, next) {
  const { email } = req.body || {};
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid email address');
  }

  if (!isSmtpConfigured()) {
    return sendError(res, 503, 'SERVICE_UNAVAILABLE', 'Password reset is temporarily unavailable');
  }

  try {
    const resetRequest = {
      email: email.trim().toLowerCase(),
      User,
      clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
      sendEmail: sendPasswordResetEmail
    };
    res.status(202).json({
      message: 'If an account exists for this email, a password reset link will be sent.'
    });

    setImmediate(() => {
      issuePasswordReset(resetRequest).catch(() => {
        console.error('Password reset request processing failed');
      });
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  const { token, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Password must be at least 8 characters and no more than 72 bytes');
  }

  try {
    const updated = await completePasswordReset({ token, password, User });
    if (!updated) {
      return sendError(res, 400, 'INVALID_RESET_TOKEN', 'Reset link is invalid or expired');
    }

    res.json({ message: 'Password has been reset. You can now sign in.' });
  } catch (error) {
    next(error);
  }
}
