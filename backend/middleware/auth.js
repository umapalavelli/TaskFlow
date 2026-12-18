import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendError } from './errors.js';

export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return sendError(res, 401, 'UNAUTHORIZED', 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return sendError(res, 401, 'UNAUTHORIZED', 'Invalid or expired token');
  }

  try {
    const user = await User.findById(payload.id);
    if (!user) return sendError(res, 401, 'UNAUTHORIZED', 'Account no longer exists');
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
