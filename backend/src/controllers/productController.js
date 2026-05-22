'use strict';
const { pool }          = require('../config/db');
const { recordImmutable } = require('../utils/blockchainHelper');

/** GET /api/products */
async function list(req, res) {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, pr.min_price AS rule_min_price, pr.max_discount_pct
       FROM products p LEFT JOIN price_rules pr ON pr.product_id = p.id AND pr.business_id = p.business_id
       WHERE p.business_id = ? AND p.is_active = 1 ORDER BY p.name`,
      [req.user.business_id]
    );
    res.json({ ok: true, products: rows });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/products/:id */
async function get(req, res) {
  try {
    const [[row]] = await pool.execute('SELECT * FROM products WHERE id = ? AND business_id = ?', [req.params.id, req.user.business_id]);
    if (!row) return res.status(404).json({ ok: false, message: 'Product not found.' });
    res.json({ ok: true, product: row });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** POST /api/products */
async function create(req, res) {
  try {
    const { name, category, sku, buyPrice, sellPrice, minPrice, quantity = 0, reorderLevel = 5, description, supplier } = req.body;
    const buy = Number(buyPrice ?? 0);
    const sell = Number(sellPrice ?? 0);
    const min = minPrice === undefined || minPrice === '' ? null : Number(minPrice);
    const qty = Number(quantity ?? 0);
    const reorder = Number(reorderLevel ?? 5);

    if (!name || !category || !sku) {
      return res.status(400).json({ ok: false, message: 'Name, category and SKU are required.' });
    }
    if (!Number.isFinite(buy) || !Number.isFinite(sell) || (min !== null && !Number.isFinite(min)) || !Number.isFinite(qty) || !Number.isFinite(reorder)) {
      return res.status(400).json({ ok: false, message: 'Invalid numeric values for product fields.' });
    }

    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : null;
    const [result] = await pool.execute(
      'INSERT INTO products (business_id, name, category, sku, buy_price, sell_price, min_price, quantity, reorder_level, description, supplier, image_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      [req.user.business_id, name, category, sku, buy, sell, min, qty, reorder, description || null, supplier || null, imageUrl]
    );
    if (min !== null) {
      await pool.execute(
        'INSERT INTO price_rules (business_id, product_id, min_price, set_by) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE min_price = ?',
        [req.user.business_id, result.insertId, min, req.user.id, min]
      );
    }
    const [[row]] = await pool.execute('SELECT * FROM products WHERE id = ?', [result.insertId]);
    res.status(201).json({ ok: true, product: row });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** PUT /api/products/:id */
async function update(req, res) {
  try {
    const [[existing]] = await pool.execute('SELECT * FROM products WHERE id = ? AND business_id = ?', [req.params.id, req.user.business_id]);
    if (!existing) return res.status(404).json({ ok: false, message: 'Product not found.' });
    const { name, category, sku, buyPrice, sellPrice, minPrice, quantity, reorderLevel, description, supplier } = req.body;
    const buy = Number(buyPrice ?? existing.buy_price ?? 0);
    const sell = Number(sellPrice ?? existing.sell_price ?? 0);
    const min = minPrice === undefined || minPrice === '' ? null : Number(minPrice);
    const qty = Number(quantity ?? existing.quantity ?? 0);
    const reorder = Number(reorderLevel ?? existing.reorder_level ?? 5);

    if (!name || !category || !sku) {
      return res.status(400).json({ ok: false, message: 'Name, category and SKU are required.' });
    }
    if (!Number.isFinite(buy) || !Number.isFinite(sell) || (min !== null && !Number.isFinite(min)) || !Number.isFinite(qty) || !Number.isFinite(reorder)) {
      return res.status(400).json({ ok: false, message: 'Invalid numeric values for product fields.' });
    }

    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : existing.image_url;
    await pool.execute(
      'UPDATE products SET name=?,category=?,sku=?,buy_price=?,sell_price=?,min_price=?,quantity=?,reorder_level=?,description=?,supplier=?,image_url=? WHERE id=?',
      [name, category, sku, buy, sell, min, qty, reorder, description || null, supplier || null, imageUrl, req.params.id]
    );
    if (minPrice !== undefined) {
      await pool.execute(
        'INSERT INTO price_rules (business_id, product_id, min_price, set_by) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE min_price=?, set_by=?',
        [req.user.business_id, req.params.id, min, req.user.id, min, req.user.id]
      );
    }
    const [[row]] = await pool.execute('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json({ ok: true, product: row });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** DELETE /api/products/:id */
async function remove(req, res) {
  try {
    const [[existing]] = await pool.execute(
      'SELECT id, name, quantity, is_active FROM products WHERE id = ? AND business_id = ?',
      [req.params.id, req.user.business_id]
    );
    if (!existing) return res.status(404).json({ ok: false, message: 'Product not found.' });
    if (!existing.is_active) {
      return res.status(400).json({ ok: false, message: 'Product is already removed.' });
    }

    await pool.execute('UPDATE products SET is_active = 0 WHERE id = ? AND business_id = ?', [req.params.id, req.user.business_id]);

    const [[counts]] = await pool.execute(
      'SELECT COUNT(*) AS remainingProducts FROM products WHERE business_id = ? AND is_active = 1',
      [req.user.business_id]
    );

    res.json({
      ok: true,
      message: 'Product removed successfully.',
      removed: {
        id: existing.id,
        name: existing.name,
        remainingStock: Number(existing.quantity) || 0,
      },
      remainingProducts: Number(counts.remainingProducts) || 0,
    });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** PUT /api/products/:id/price-rule — Admin sets minimum price */
async function setPriceRule(req, res) {
  try {
    const { minPrice, maxDiscountPct = 0, notes } = req.body;
    await pool.execute(
      'INSERT INTO price_rules (business_id, product_id, min_price, max_discount_pct, notes, set_by) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE min_price=?, max_discount_pct=?, notes=?, set_by=?',
      [req.user.business_id, req.params.id, minPrice, maxDiscountPct, notes || null, req.user.id, minPrice, maxDiscountPct, notes || null, req.user.id]
    );
    await pool.execute('UPDATE products SET min_price = ? WHERE id = ? AND business_id = ?', [minPrice, req.params.id, req.user.business_id]);
    res.json({ ok: true, message: 'Price rule updated.' });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/products/low-stock */
async function lowStock(req, res) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE business_id = ? AND quantity <= reorder_level AND is_active = 1 ORDER BY quantity ASC',
      [req.user.business_id]
    );
    res.json({ ok: true, products: rows });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

module.exports = { list, get, create, update, remove, setPriceRule, lowStock };
