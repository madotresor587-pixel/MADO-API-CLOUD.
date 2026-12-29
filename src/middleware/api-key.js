import { query, execute } from '../database/database.js';
import { hashApiKey } from '../modules/auth/keys.js';

const DAILY_LIMITS = {
  free: 1000,
  premium: 50000
};

export async function requireDeveloperApiKey(req, res, next) {
  try {
    const key = req.headers['x-api-key'];

    if (typeof key !== 'string' || !key.startsWith('mado_')) {
      return res.status(401).json({
        success: false,
        error: 'API_KEY_REQUIRED'
      });
    }

    const user = query(
      `SELECT users.id, users.name, users.email, users.plan
       FROM api_keys
       JOIN users ON users.id = api_keys.user_id
       WHERE api_keys.key_hash = ?`,
      [hashApiKey(key)]
    )[0];

    if (!user) {
      return res.status(403).json({
        success: false,
        error: 'INVALID_API_KEY'
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    const result = query(
      `SELECT COUNT(*) AS total FROM usage
       WHERE user_id = ? AND date(created_at) = date(?)`,
      [user.id, today]
    )[0];

    const limit = DAILY_LIMITS[user.plan] || DAILY_LIMITS.free;

    if (result.total >= limit) {
      return res.status(429).json({
        success: false,
        error: 'DAILY_QUOTA_EXCEEDED',
        limit,
        plan: user.plan
      });
    }

    execute(
      'INSERT INTO usage (user_id, endpoint) VALUES (?, ?)',
      [user.id, req.originalUrl]
    );

    req.apiClient = user;
    next();
  } catch (error) {
    console.error('API key error:', error);
    res.status(500).json({
      success: false,
      error: 'API_AUTHENTICATION_FAILED'
    });
  }
}
