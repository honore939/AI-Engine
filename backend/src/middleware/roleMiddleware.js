'use strict';

/**
 * Restrict route to specific roles.
 * @param {...string} roles  e.g. 'admin', 'manager', 'employee'
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ ok: false, message: 'Not authenticated.' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}.`,
      });
    }
    next();
  };
}

/**
 * Verify the subscription is active for the user's business.
 */
async function requireActiveSubscription(req, res, next) {
  try {
    const { pool } = require('../config/db');
    const [[sub]] = await pool.execute(
      `SELECT s.status, s.end_date FROM subscriptions s
       JOIN businesses b ON b.subscription_id = s.id
       WHERE b.id = ?`,
      [req.user.business_id]
    );
    if (!sub || (sub.status === 'expired' && req.user.role !== 'admin')) {
      return res.status(402).json({ ok: false, message: 'Subscription expired. Please renew to continue.', code: 'SUBSCRIPTION_EXPIRED' });
    }
    next();
  } catch {
    next(); // non-critical — don't block on DB errors
  }
}

module.exports = { requireRole, requireActiveSubscription };
