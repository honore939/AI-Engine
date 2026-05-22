'use strict';
const { pool }          = require('../config/db');
const { recordImmutable } = require('../utils/blockchainHelper');

/** GET /api/expenses */
async function list(req, res) {
  try {
    const { from, to, category } = req.query;
    let where = 'WHERE e.business_id = ?';
    const params = [req.user.business_id];
    if (from)     { where += ' AND e.expense_date >= ?'; params.push(from); }
    if (to)       { where += ' AND e.expense_date <= ?'; params.push(to); }
    if (category) { where += ' AND e.category = ?'; params.push(category); }
    const [rows] = await pool.execute(
      `SELECT e.*, u.full_name AS recorded_by_name FROM expenses e
       JOIN users u ON u.id = e.recorded_by ${where} ORDER BY e.expense_date DESC`,
      params
    );
    res.json({ ok: true, expenses: rows });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** POST /api/expenses */
async function create(req, res) {
  try {
    const { category, description, amount, paymentMethod = 'cash', expenseDate } = req.body;
    const receiptUrl = req.file ? `/uploads/receipts/${req.file.filename}` : null;
    const [result] = await pool.execute(
      'INSERT INTO expenses (business_id, category, description, amount, payment_method, receipt_url, expense_date, recorded_by) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.business_id, category, description || null, amount, paymentMethod, receiptUrl, expenseDate || new Date().toISOString().slice(0, 10), req.user.id]
    );
    recordImmutable({ businessId: req.user.business_id, recordType: 'expense', entityId: result.insertId, entityTable: 'expenses', payload: { amount, category, description } })
      .then(({ hash }) => pool.execute('UPDATE expenses SET data_hash = ? WHERE id = ?', [hash, result.insertId]))
      .catch(() => {});
    const [[row]] = await pool.execute('SELECT * FROM expenses WHERE id = ?', [result.insertId]);
    res.status(201).json({ ok: true, expense: row });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** PUT /api/expenses/:id */
async function update(req, res) {
  try {
    const [[existing]] = await pool.execute('SELECT * FROM expenses WHERE id = ? AND business_id = ?', [req.params.id, req.user.business_id]);
    if (!existing) return res.status(404).json({ ok: false, message: 'Expense not found.' });
    const { category, description, amount, paymentMethod, expenseDate } = req.body;
    await pool.execute(
      'UPDATE expenses SET category=?,description=?,amount=?,payment_method=?,expense_date=? WHERE id=?',
      [category, description || null, amount, paymentMethod || 'cash', expenseDate, req.params.id]
    );
    const [[row]] = await pool.execute('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    res.json({ ok: true, expense: row });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** DELETE /api/expenses/:id */
async function remove(req, res) {
  try {
    await pool.execute('DELETE FROM expenses WHERE id = ? AND business_id = ?', [req.params.id, req.user.business_id]);
    res.json({ ok: true, message: 'Expense deleted.' });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/expenses/summary */
async function summary(req, res) {
  try {
    const [byCategory] = await pool.execute(
      `SELECT category, SUM(amount) AS total FROM expenses WHERE business_id = ? AND expense_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) GROUP BY category ORDER BY total DESC`,
      [req.user.business_id]
    );
    const [[month]] = await pool.execute(
      "SELECT COALESCE(SUM(amount),0) AS total FROM expenses WHERE business_id = ? AND MONTH(expense_date)=MONTH(NOW()) AND YEAR(expense_date)=YEAR(NOW())",
      [req.user.business_id]
    );
    res.json({ ok: true, byCategory, monthTotal: month.total });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

module.exports = { list, create, update, remove, summary };
