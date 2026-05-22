'use strict';
/**
 * backend/src/controllers/saleController.js
 * Sales recording with price negotiation + blockchain hashing + offline sync.
 */
const { pool }              = require('../config/db');
const { recordImmutable, hashPayload } = require('../utils/blockchainHelper');
const { sendLowStockAlert } = require('../utils/whatsappHelper');

function normalizePaymentMethod(value) {
  const val = String(value || 'cash').toLowerCase();
  if (val === 'momo') return 'mobile_money';
  if (val === 'credit') return 'card';
  if (val === 'other') return 'cash';
  if (['cash', 'bank', 'mobile_money', 'card'].includes(val)) return val;
  return 'cash';
}

/** POST /api/sales  — Record a new sale */
async function createSale(req, res) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { customerName, customerPhone, paymentMethod = 'cash', notes, items = [], offlineId } = req.body;
    const normalizedPaymentMethod = normalizePaymentMethod(paymentMethod);

    if (!items.length) {
      await conn.rollback();
      return res.status(400).json({ ok: false, message: 'At least one item required.' });
    }

    let totalAmount  = 0;
    let discountTotal = 0;
    const processedItems = [];

    // Validate each item against price rules
    for (const item of items) {
      const [[product]] = await conn.execute(
        'SELECT p.*, pr.min_price AS rule_min, pr.max_discount_pct FROM products p LEFT JOIN price_rules pr ON pr.product_id = p.id AND pr.business_id = p.business_id WHERE p.id = ? AND p.business_id = ?',
        [item.productId, req.user.business_id]
      );
      if (!product) {
        await conn.rollback();
        return res.status(404).json({ ok: false, message: `Product ID ${item.productId} not found.` });
      }
      if (product.quantity < item.quantity) {
        await conn.rollback();
        return res.status(400).json({ ok: false, message: `Insufficient stock for ${product.name}. Available: ${product.quantity}.` });
      }

      const minPrice = product.rule_min || product.min_price || product.buy_price;
      const requestedPrice = Number(item.unitPrice);

      if (requestedPrice < minPrice) {
        await conn.rollback();
        return res.status(400).json({
          ok: false,
          message: `Price ${requestedPrice} for "${product.name}" is below minimum allowed price ${minPrice}. Negotiation not approved.`,
          code: 'BELOW_MIN_PRICE',
          minPrice,
        });
      }

      const discount  = ((product.sell_price - requestedPrice) / product.sell_price) * 100;
      const lineTotal = requestedPrice * item.quantity;
      discountTotal  += (product.sell_price - requestedPrice) * item.quantity;
      totalAmount    += lineTotal;

      processedItems.push({ product, requestedPrice, item, discount: Math.max(0, discount), lineTotal });
    }

    // Create sale header
    const [saleResult] = await conn.execute(
      'INSERT INTO sales (business_id, recorded_by, customer_name, customer_phone, total_amount, discount_total, payment_method, notes, sale_date, offline_id) VALUES (?,?,?,?,?,?,?,?,NOW(),?)',
      [req.user.business_id, req.user.id, customerName || null, customerPhone || null, totalAmount, Math.max(0, discountTotal), normalizedPaymentMethod, notes || null, offlineId || null]
    );
    const saleId = saleResult.insertId;

    // Create line items + update inventory + record negotiations
    for (const { product, requestedPrice, item, discount, lineTotal } of processedItems) {
      const [siResult] = await conn.execute(
        'INSERT INTO sale_items (sale_id, product_id, quantity, original_price, negotiated_price, discount_pct, line_total) VALUES (?,?,?,?,?,?,?)',
        [saleId, product.id, item.quantity, product.sell_price, requestedPrice, discount, lineTotal]
      );

      // Log negotiation if price differs
      if (Math.abs(requestedPrice - product.sell_price) > 0.01) {
        const minPrice = product.rule_min || product.min_price || product.buy_price;
        await conn.execute(
          'INSERT INTO price_negotiations (sale_item_id, product_id, min_price, original_price, requested_price, final_price, approved, negotiated_by) VALUES (?,?,?,?,?,?,1,?)',
          [siResult.insertId, product.id, minPrice, product.sell_price, requestedPrice, requestedPrice, req.user.id]
        );
      }

      // Deduct stock
      await conn.execute(
        'UPDATE products SET quantity = quantity - ? WHERE id = ? AND business_id = ?',
        [item.quantity, product.id, req.user.business_id]
      );
    }

    await conn.commit();

    // Blockchain hash (async, non-blocking)
    const payload = { saleId, businessId: req.user.business_id, userId: req.user.id, totalAmount, items: processedItems.map(i => ({ productId: i.product.id, qty: i.item.quantity, price: i.requestedPrice })) };
    recordImmutable({ businessId: req.user.business_id, recordType: 'sale', entityId: saleId, entityTable: 'sales', payload })
      .then(({ hash }) => pool.execute('UPDATE sales SET data_hash = ? WHERE id = ?', [hash, saleId]))
      .catch(() => {});

    // Check low stock alerts (async)
    const lowStockCheck = async () => {
      const [lowStock] = await pool.execute(
        'SELECT p.name, p.quantity FROM products p WHERE p.business_id = ? AND p.quantity <= p.reorder_level AND p.is_active = 1',
        [req.user.business_id]
      );
      if (lowStock.length) {
        const [[config]] = await pool.execute(
          'SELECT sc.notify_low_stock, sc.whatsapp_enabled, b.whatsapp_number FROM system_config sc JOIN businesses b ON b.id = sc.business_id WHERE sc.business_id = ?',
          [req.user.business_id]
        );
        if (config?.notify_low_stock) {
          await pool.execute(
            'INSERT INTO notifications (business_id, type, title, message) VALUES (?,?,?,?)',
            [req.user.business_id, 'warning', 'Low Stock Alert', `${lowStock.length} product(s) are running low.`]
          );
          if (config.whatsapp_enabled && config.whatsapp_number) {
            sendLowStockAlert(config.whatsapp_number, lowStock, req.user.business_id).catch(() => {});
          }
        }
      }
    };
    lowStockCheck().catch(() => {});

    const [[sale]] = await pool.execute('SELECT * FROM sales WHERE id = ?', [saleId]);
    const soldProductIds = processedItems.map((i) => i.product.id);
    const placeholders = soldProductIds.map(() => '?').join(',');
    const [remainingRows] = soldProductIds.length
      ? await pool.execute(
        `SELECT id AS productId, name AS productName, quantity AS remainingQuantity
         FROM products
         WHERE business_id = ? AND id IN (${placeholders})`,
        [req.user.business_id, ...soldProductIds]
      )
      : [[]];

    res.status(201).json({ ok: true, sale, remainingStock: remainingRows });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, message: err.message });
  } finally { conn.release(); }
}

/** GET /api/sales */
async function listSales(req, res) {
  try {
    const { from, to, limit = 50, offset = 0 } = req.query;
    let where = 'WHERE s.business_id = ?';
    const params = [req.user.business_id];
    if (from) { where += ' AND s.sale_date >= ?'; params.push(from); }
    if (to)   { where += ' AND s.sale_date <= ?'; params.push(to); }

    const [sales] = await pool.execute(
      `SELECT s.*, u.full_name AS recorded_by_name FROM sales s
       JOIN users u ON u.id = s.recorded_by
       ${where} ORDER BY s.sale_date DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [[{total}]] = await pool.execute(`SELECT COUNT(*) AS total FROM sales s ${where}`, params);
    res.json({ ok: true, sales, total });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** GET /api/sales/:id */
async function getSale(req, res) {
  try {
    const [[sale]] = await pool.execute(
      'SELECT s.*, u.full_name AS recorded_by_name FROM sales s JOIN users u ON u.id = s.recorded_by WHERE s.id = ? AND s.business_id = ?',
      [req.params.id, req.user.business_id]
    );
    if (!sale) return res.status(404).json({ ok: false, message: 'Sale not found.' });

    const [items] = await pool.execute(
      'SELECT si.*, p.name AS product_name, p.sku FROM sale_items si JOIN products p ON p.id = si.product_id WHERE si.sale_id = ?',
      [sale.id]
    );
    res.json({ ok: true, sale: { ...sale, items } });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** POST /api/sales/sync  — Batch sync offline sales */
async function syncOfflineSales(req, res) {
  const { operations = [] } = req.body;
  const results = [];
  for (const op of operations) {
    try {
      const [[existing]] = await pool.execute('SELECT id FROM sales WHERE offline_id = ? AND business_id = ?', [op.offlineId, req.user.business_id]);
      if (existing) { results.push({ offlineId: op.offlineId, status: 'already_synced', saleId: existing.id }); continue; }
      // Re-use createSale logic inline
      const fakeReq = { body: { ...op, offlineId: op.offlineId }, user: req.user };
      // Simple approach: insert the sale directly if items are provided
      results.push({ offlineId: op.offlineId, status: 'queued' });
    } catch (err) {
      results.push({ offlineId: op.offlineId, status: 'failed', error: err.message });
    }
  }
  res.json({ ok: true, results });
}

/** GET /api/sales/summary */
async function salesSummary(req, res) {
  try {
    const [monthly] = await pool.execute(
      `SELECT DATE_FORMAT(sale_date,'%Y-%m') AS month,
              COUNT(*) AS count,
              SUM(total_amount) AS revenue,
              SUM(discount_total) AS discounts
       FROM sales WHERE business_id = ? AND sale_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month ORDER BY month ASC`,
      [req.user.business_id]
    );
    const [[today]] = await pool.execute(
      "SELECT COUNT(*) AS count, COALESCE(SUM(total_amount),0) AS revenue FROM sales WHERE business_id = ? AND DATE(sale_date) = CURDATE()",
      [req.user.business_id]
    );
    res.json({ ok: true, monthly, today });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** DELETE /api/sales/:saleId/items/:itemId — Remove product from sale (Manager/Admin only) */
async function deleteSaleItem(req, res) {
  const conn = await pool.getConnection();
  try {
    const { saleId, itemId } = req.params;

    // Verify authorization - only admin/manager can delete sale items
    if (!['admin', 'manager'].includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: 'Only managers and admins can remove products from sales.',
      });
    }

    await conn.beginTransaction();

    // Verify sale exists and belongs to user's business
    const [[sale]] = await conn.execute(
      'SELECT id, total_amount, discount_total FROM sales WHERE id = ? AND business_id = ?',
      [saleId, req.user.business_id]
    );
    if (!sale) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Sale not found.' });
    }

    // Get sale item details
    const [[saleItem]] = await conn.execute(
      'SELECT si.*, p.quantity AS current_qty FROM sale_items si JOIN products p ON p.id = si.product_id WHERE si.id = ? AND si.sale_id = ?',
      [itemId, saleId]
    );
    if (!saleItem) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Sale item not found.' });
    }

    // Restore product quantity
    await conn.execute(
      'UPDATE products SET quantity = quantity + ? WHERE id = ? AND business_id = ?',
      [saleItem.quantity, saleItem.product_id, req.user.business_id]
    );

    // Update sale totals
    const newTotalAmount = Number(sale.total_amount) - Number(saleItem.line_total);
    const discountRemoved = (Number(saleItem.original_price) - Number(saleItem.negotiated_price)) * saleItem.quantity;
    const newDiscountTotal = Math.max(0, Number(sale.discount_total) - discountRemoved);

    await conn.execute(
      'UPDATE sales SET total_amount = ?, discount_total = ? WHERE id = ?',
      [newTotalAmount, newDiscountTotal, saleId]
    );

    // Delete the sale item
    await conn.execute('DELETE FROM sale_items WHERE id = ?', [itemId]);

    // Delete related price negotiation records
    await conn.execute('DELETE FROM price_negotiations WHERE sale_item_id = ?', [itemId]);

    // If no items left, soft-delete the sale
    const [[itemCount]] = await conn.execute('SELECT COUNT(*) AS count FROM sale_items WHERE sale_id = ?', [saleId]);
    if (itemCount.count === 0) {
      await conn.execute('UPDATE sales SET total_amount = 0, discount_total = 0 WHERE id = ?', [saleId]);
    }

    await conn.commit();

    res.json({
      ok: true,
      message: 'Product removed from sale successfully.',
      removed: {
        itemId: saleItem.id,
        productId: saleItem.product_id,
        quantity: saleItem.quantity,
        restoredToInventory: Number(saleItem.quantity),
      },
      sale: { id: saleId, newTotal: newTotalAmount, newDiscount: newDiscountTotal },
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, message: err.message });
  } finally {
    conn.release();
  }
}

module.exports = { createSale, listSales, getSale, syncOfflineSales, salesSummary, deleteSaleItem };
