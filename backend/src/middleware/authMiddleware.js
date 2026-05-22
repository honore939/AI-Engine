'use strict';
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';

/**
 * Verify JWT and attach req.user.
 */
async function authenticate(req, res, next) {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ ok: false, message: 'Authentication required.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [[user]] = await pool.execute(
      'SELECT id, full_name, email, phone, role, business_id, avatar_url, is_active, verification_status FROM users WHERE id = ?',
      [decoded.id]
    );
    if (!user || !user.is_active || user.verification_status !== 'verified') {
      return res.status(401).json({ ok: false, message: 'Account not active or not verified.' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ ok: false, message: 'Invalid or expired token. Please log in again.' });
  }
}

module.exports = { authenticate };
