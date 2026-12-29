import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { query, execute } from '../database/database.js';
import { createApiKey, hashApiKey } from '../modules/auth/keys.js';
import { requireUser } from '../middleware/auth-user.js';

const router = Router();

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' || name.trim().length < 2 ||
      name.length > 60 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        error: 'INVALID_REGISTRATION_DATA',
        message: 'Nom, email valide et mot de passe de 8 caractères minimum requis.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (query('SELECT id FROM users WHERE email = ?', [normalizedEmail]).length) {
      return res.status(409).json({
        success: false,
        error: 'EMAIL_ALREADY_EXISTS'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name.trim(), normalizedEmail, hashedPassword]
    );

    const user = query(
      'SELECT id, name, email, plan FROM users WHERE email = ?',
      [normalizedEmail]
    )[0];

    const apiKey = createApiKey();

    execute(
      'INSERT INTO api_keys (user_id, key_hash, prefix) VALUES (?, ?, ?)',
      [user.id, hashApiKey(apiKey), apiKey.slice(0, 10)]
    );

    res.status(201).json({
      success: true,
      message: 'Compte développeur créé.',
      token: createToken(user),
      user,
      apiKey,
      warning: 'Conservez cette clé API : elle ne sera affichée qu’une seule fois.'
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      error: 'REGISTRATION_FAILED'
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'EMAIL_AND_PASSWORD_REQUIRED'
      });
    }

    const user = query(
      'SELECT id, name, email, password, plan FROM users WHERE email = ?',
      [email.trim().toLowerCase()]
    )[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        error: 'INVALID_CREDENTIALS'
      });
    }

    delete user.password;

    res.json({
      success: true,
      token: createToken(user),
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'LOGIN_FAILED'
    });
  }
});

router.get('/me', async (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = query(
      'SELECT id, name, email, plan, created_at FROM users WHERE id = ?',
      [decoded.id]
    )[0];

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'USER_NOT_FOUND'
      });
    }

    res.json({ success: true, user });
  } catch {
    res.status(401).json({
      success: false,
      error: 'INVALID_OR_EXPIRED_TOKEN'
    });
  }
});


// List developer API keys (never reveal complete keys)
router.get('/keys', requireUser, (req, res) => {
  const keys = query(
    'SELECT id, prefix, created_at FROM api_keys WHERE user_id = ? ORDER BY id DESC',
    [req.user.id]
  );

  res.json({ success: true, keys });
});

// Create a new individual API key
router.post('/keys', requireUser, (req, res) => {
  const apiKey = createApiKey();

  execute(
    'INSERT INTO api_keys (user_id, key_hash, prefix) VALUES (?, ?, ?)',
    [req.user.id, hashApiKey(apiKey), apiKey.slice(0, 10)]
  );

  res.status(201).json({
    success: true,
    apiKey,
    warning: 'Cette clé ne sera affichée qu’une seule fois.'
  });
});

// Revoke one of the current user's API keys
router.delete('/keys/:id', requireUser, (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_KEY_ID'
    });
  }

  const existing = query(
    'SELECT id FROM api_keys WHERE id = ? AND user_id = ?',
    [id, req.user.id]
  );

  if (!existing.length) {
    return res.status(404).json({
      success: false,
      error: 'API_KEY_NOT_FOUND'
    });
  }

  execute(
    'DELETE FROM api_keys WHERE id = ? AND user_id = ?',
    [id, req.user.id]
  );

  res.json({
    success: true,
    message: 'Clé API révoquée.'
  });
});


router.get('/dashboard', requireUser, (req, res) => {
  const user = query(
    'SELECT id, name, email, plan, created_at FROM users WHERE id = ?',
    [req.user.id]
  )[0];

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'USER_NOT_FOUND'
    });
  }

  const keys = query(
    'SELECT COUNT(*) AS total FROM api_keys WHERE user_id = ?',
    [req.user.id]
  )[0];

  const usage = query(
    `SELECT COUNT(*) AS total FROM usage
     WHERE user_id = ? AND date(created_at) = date('now')`,
    [req.user.id]
  )[0];

  res.json({
    success: true,
    user,
    statistics: {
      apiKeys: keys.total,
      requestsToday: usage.total,
      dailyLimit: user.plan === 'premium' ? 50000 : 1000
    }
  });
});

export default router;
