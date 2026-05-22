'use strict';
/**
 * backend/src/controllers/authController.js
 * Registration with 4-digit verification codes, login, password reset.
 */
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const { pool }                    = require('../config/db');
const { sendVerificationCode }    = require('../utils/whatsappHelper');

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';

function makeToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

function normalise(row) {
  return {
    id:                 row.id.toString(),
    amazina:            row.full_name,
    email:              row.email,
    telefoni:           row.phone,
    urwego:             row.role,
    role:               row.role,
    avatarUrl:          row.avatar_url || null,
    businessId:         row.business_id,
    verificationStatus: row.verification_status,
    byemejwe:           Boolean(row.is_active),
    byaremwe:           row.created_at,
  };
}

/** POST /api/auth/register */
async function register(req, res) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { fullName, email, phone, password, role = 'employee', business } = req.body;

    if (!fullName || !email || !phone || !password) {
      await conn.rollback();
      return res.status(400).json({ ok: false, message: 'All fields are required.' });
    }

    const [exists] = await conn.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) {
      await conn.rollback();
      return res.status(400).json({ ok: false, message: 'Email already in use.' });
    }

    const hash = await bcrypt.hash(password, 12);
    let businessId   = null;
    let isActive     = false;
    let verifyStatus = 'pending';

    if (role === 'admin') {
      // Admin creates their own business + auto-verified
      const biz = typeof business === 'string' ? JSON.parse(business) : (business || {});
      // Create 30-day trial subscription
      const trialEnd = new Date(); trialEnd.setDate(trialEnd.getDate() + 30);
      const [sr] = await conn.execute(
        'INSERT INTO subscriptions (plan_name, status, start_date, end_date, paid_at) VALUES (?,?,CURDATE(),?,NOW())',
        ['trial', 'trial', trialEnd.toISOString().slice(0, 10)]
      );
      const [br] = await conn.execute(
        'INSERT INTO businesses (name, type, currency, address, tax_id, phone, email, whatsapp_number, subscription_id, is_verified) VALUES (?,?,?,?,?,?,?,?,?,1)',
        [biz.name || biz.izina || 'My Business', biz.type || biz.ubwoko || 'Retail',
         biz.currency || biz.ifaranga || 'RWF', biz.address || biz.aderesi || '',
         biz.taxId || biz.numeroYumusanzu || null, phone, email, phone, sr.insertId]
      );
      businessId   = br.insertId;
      isActive     = true;
      verifyStatus = 'verified';
      await conn.execute('INSERT IGNORE INTO system_config (business_id) VALUES (?)', [businessId]);
    } else {
      // Manager/Employee — look up business by name or join code
      const bizName = typeof business === 'string' ? business : (business?.name || business?.izina || '');
      if (bizName) {
        const [[biz]] = await conn.execute('SELECT id FROM businesses WHERE name = ?', [bizName]);
        if (biz) businessId = biz.id;
      }
    }

    const avatarUrl = req.file ? `/uploads/avatars/${req.file.filename}` : null;
    const [ur] = await conn.execute(
      'INSERT INTO users (full_name, email, phone, password_hash, role, avatar_url, business_id, is_active, verification_status) VALUES (?,?,?,?,?,?,?,?,?)',
      [fullName, email, phone, hash, role, avatarUrl, businessId, isActive ? 1 : 0, verifyStatus]
    );

    // Generate 4-digit code for non-admin users
    if (role !== 'admin' && businessId) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      // Find admin of this business
      const [[admin]] = await conn.execute(
        'SELECT id, phone FROM users WHERE business_id = ? AND role = ? AND is_active = 1 LIMIT 1',
        [businessId, 'admin']
      );

      if (admin) {
        await conn.execute(
          'INSERT INTO verification_codes (user_id, code, sent_to, expires_at) VALUES (?,?,?,?)',
          [ur.insertId, code, admin.id, expires]
        );

        // Notify admin
        await conn.execute(
          'INSERT INTO notifications (business_id, user_id, type, title, message) VALUES (?,?,?,?,?)',
          [businessId, admin.id, 'info', 'New User Registration', `${fullName} (${role}) wants to join. Verification code: ${code}`]
        );

        // Send via WhatsApp (non-blocking)
        sendVerificationCode(admin.phone, code, fullName).catch(() => {});
      }
    }

    await conn.commit();

    if (role === 'admin') {
      const [[row]] = await conn.execute('SELECT * FROM users WHERE id = ?', [ur.insertId]);
      return res.status(201).json({ ok: true, token: makeToken(row), user: normalise(row) });
    }

    res.status(201).json({
      ok: true,
      pending: true,
      message: `Account created. A 4-digit code has been sent to your admin. Enter it to activate your account.`,
      userId: ur.insertId,
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, message: err.message });
  } finally { conn.release(); }
}

/** POST /api/auth/verify-code */
async function verifyCode(req, res) {
  try {
    const { userId, code } = req.body;
    if (!userId || !code) return res.status(400).json({ ok: false, message: 'userId and code required.' });

    const [[vc]] = await pool.execute(
      'SELECT * FROM verification_codes WHERE user_id = ? AND code = ? AND used = 0 AND expires_at > NOW()',
      [userId, code]
    );
    if (!vc) return res.status(400).json({ ok: false, message: 'Invalid or expired verification code.' });

    await pool.execute('UPDATE users SET is_active = 1, verification_status = ? WHERE id = ?', ['verified', userId]);
    await pool.execute('UPDATE verification_codes SET used = 1 WHERE id = ?', [vc.id]);

    const [[row]] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
    res.json({ ok: true, token: makeToken(row), user: normalise(row) });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** POST /api/auth/login */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ ok: false, message: 'Email and password required.' });

    const [[row]] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (!row) return res.status(401).json({ ok: false, message: 'Invalid credentials.' });
    if (row.verification_status === 'pending') return res.status(403).json({ ok: false, message: 'Account pending verification. Enter the code sent to your admin.', pending: true, userId: row.id });
    if (!row.is_active) return res.status(403).json({ ok: false, message: 'Account is inactive or suspended.' });

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) return res.status(401).json({ ok: false, message: 'Invalid credentials.' });

    await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [row.id]);
    res.json({ ok: true, token: makeToken(row), user: normalise(row) });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** GET /api/auth/me */
async function me(req, res) {
  try {
    const [[row]] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!row) return res.status(404).json({ ok: false, message: 'User not found.' });
    res.json({ ok: true, user: normalise(row) });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** POST /api/auth/logout */
function logout(_req, res) {
  res.json({ ok: true, message: 'Logged out.' });
}

/** POST /api/auth/forgot-password */
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ ok: false, message: 'Email required.' });
    const [[user]] = await pool.execute('SELECT id, phone FROM users WHERE email = ?', [email]);
    if (!user) return res.json({ ok: true, message: 'If that email exists, reset instructions have been sent.' });

    const token   = crypto.randomBytes(48).toString('hex');
    const expires = new Date(Date.now() + 3600000);
    await pool.execute('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?', [token, expires, user.id]);

    const link = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${token}`;
    console.log(`[DEV] Reset link: ${link}`);
    res.json({ ok: true, message: 'Reset instructions sent.', devToken: process.env.NODE_ENV !== 'production' ? token : undefined });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** GET /api/auth/reset-password/:token */
async function validateResetToken(req, res) {
  try {
    const [[row]] = await pool.execute('SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()', [req.params.token]);
    if (!row) return res.status(400).json({ ok: false, message: 'Token invalid or expired.' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** POST /api/auth/reset-password */
async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;
    if (!token || !password || password.length < 8) return res.status(400).json({ ok: false, message: 'Token and password (min 8 chars) required.' });
    const [[row]] = await pool.execute('SELECT id FROM users WHERE reset_token = ? AND reset_token_expires > NOW()', [token]);
    if (!row) return res.status(400).json({ ok: false, message: 'Token invalid or expired.' });
    const hash = await bcrypt.hash(password, 12);
    await pool.execute('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?', [hash, row.id]);
    res.json({ ok: true, message: 'Password reset successfully.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** POST /api/auth/change-password */
async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) return res.status(400).json({ ok: false, message: 'Current password and new password (min 8 chars) required.' });
    const [[row]] = await pool.execute('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    const match   = await bcrypt.compare(currentPassword, row.password_hash);
    if (!match) return res.status(400).json({ ok: false, message: 'Current password incorrect.' });
    const hash = await bcrypt.hash(newPassword, 12);
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
    res.json({ ok: true, message: 'Password changed.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** PUT /api/auth/profile */
async function updateProfile(req, res) {
  try {
    const { fullName, phone } = req.body;
    const updates = [];
    const params = [];
    if (fullName) { updates.push('full_name = ?'); params.push(fullName); }
    if (phone)    { updates.push('phone = ?');     params.push(phone); }
    if (req.file) { updates.push('avatar_url = ?'); params.push(`/uploads/avatars/${req.file.filename}`); }
    if (updates.length === 0) return res.status(400).json({ ok: false, message: 'Nothing to update.' });
    params.push(req.user.id);
    await pool.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    const [[row]] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ ok: true, user: normalise(row) });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

module.exports = { register, verifyCode, login, me, logout, forgotPassword, validateResetToken, resetPassword, changePassword, updateProfile };
