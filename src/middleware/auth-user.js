import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export function requireUser(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  try {
    if (!token) throw new Error('Missing token');
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: 'INVALID_OR_EXPIRED_TOKEN'
    });
  }
}
