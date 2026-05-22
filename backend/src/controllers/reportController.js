'use strict';
/**
 * backend/src/controllers/reportController.js
 * Role-based dashboard, AI analysis, blockchain audit, WhatsApp reports.
 */
const { pool }                = require('../config/db');
const ai                      = require('../models/aiModel');
const { getChain }            = require('../utils/blockchainHelper');
const { sendBusinessReport }  = require('../utils/whatsappHelper');

/** GET /api/reports/dashboard */
async function getDashboard(req, res) {
  try {
    const role = req.user.role;
    const bizId = req.user.business_id;

    // Common: today's sales, total revenue this month
    const [[todaySales]] = await pool.execute(
      `SELECT COUNT(DISTINCT s.id) AS count,
              COALESCE(SUM(si.line_total),0) AS revenue
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE s.business_id = ? AND DATE(s.sale_date) = CURDATE()`,
      [bizId]
    );
    const [[monthRevenue]] = await pool.execute(
      `SELECT COALESCE(SUM(si.line_total),0) AS revenue
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE s.business_id = ?
         AND MONTH(s.sale_date)=MONTH(NOW())
         AND YEAR(s.sale_date)=YEAR(NOW())`,
      [bizId]
    );
    const [[monthExpenses]] = await pool.execute(
      "SELECT COALESCE(SUM(amount),0) AS total FROM expenses WHERE business_id = ? AND MONTH(expense_date)=MONTH(NOW()) AND YEAR(expense_date)=YEAR(NOW())",
      [bizId]
    );
    const [[monthCogs]] = await pool.execute(
      `SELECT COALESCE(SUM(si.quantity * p.buy_price),0) AS total
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.id
       JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ?
         AND MONTH(s.sale_date)=MONTH(NOW())
         AND YEAR(s.sale_date)=YEAR(NOW())`,
      [bizId]
    );

    const operatingExpenses = Number(monthExpenses.total || 0);
    const cogs = Number(monthCogs.total || 0);
    const totalExpenses = operatingExpenses + cogs;

    const data = {
      today:        todaySales,
      monthRevenue: monthRevenue.revenue,
      monthOperatingExpenses: operatingExpenses,
      monthCogs: cogs,
      monthExpenses: totalExpenses,
      profit:       Number(monthRevenue.revenue || 0) - totalExpenses,
    };

    if (role === 'admin') {
      const [[userCount]] = await pool.execute('SELECT COUNT(*) AS count FROM users WHERE business_id = ? AND is_active = 1', [bizId]);
      const [[productCount]] = await pool.execute('SELECT COUNT(*) AS count FROM products WHERE business_id = ? AND is_active = 1', [bizId]);
      const [notifications] = await pool.execute('SELECT * FROM notifications WHERE business_id = ? AND is_read = 0 ORDER BY created_at DESC LIMIT 5', [bizId]);
      Object.assign(data, { userCount: userCount.count, productCount: productCount.count, notifications });
    }

    if (role === 'admin' || role === 'manager') {
      const [lowStock] = await pool.execute('SELECT name, quantity, reorder_level FROM products WHERE business_id = ? AND quantity <= reorder_level AND is_active = 1 ORDER BY quantity ASC LIMIT 5', [bizId]);
      const [recentSales] = await pool.execute(
        'SELECT s.*, u.full_name AS by_name FROM sales s JOIN users u ON u.id = s.recorded_by WHERE s.business_id = ? ORDER BY s.sale_date DESC LIMIT 5',
        [bizId]
      );
      Object.assign(data, { lowStock, recentSales });
    }

    if (role === 'employee') {
      const [mySales] = await pool.execute(
        'SELECT * FROM sales WHERE recorded_by = ? AND business_id = ? ORDER BY sale_date DESC LIMIT 10',
        [req.user.id, bizId]
      );
      Object.assign(data, { mySales, myCount: mySales.length });
    }

    res.json({ ok: true, role, data });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/reports/ai-analysis */
async function getAiAnalysis(req, res) {
  try {
    const bizId = req.user.business_id;

    // Fetch 12 months of history
    const [monthly] = await pool.execute(
      `SELECT DATE_FORMAT(s.sale_date,'%Y-%m') AS month,
              COALESCE(SUM(si.line_total),0) AS revenue,
              0 AS expenses
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE s.business_id = ? AND s.sale_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month ORDER BY month ASC`,
      [bizId]
    );
    const [expMonthly] = await pool.execute(
      `SELECT DATE_FORMAT(expense_date,'%Y-%m') AS month, COALESCE(SUM(amount),0) AS total
       FROM expenses WHERE business_id = ? AND expense_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month ORDER BY month ASC`,
      [bizId]
    );
    const [cogsMonthly] = await pool.execute(
      `SELECT DATE_FORMAT(s.sale_date,'%Y-%m') AS month,
              COALESCE(SUM(si.quantity * p.buy_price),0) AS total
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.id
       JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ? AND s.sale_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
       GROUP BY month ORDER BY month ASC`,
      [bizId]
    );

    // Merge operating expenses + COGS into monthly so trends reflect real product costs.
    const expMap = Object.fromEntries(expMonthly.map(e => [e.month, e.total]));
    const cogsMap = Object.fromEntries(cogsMonthly.map(e => [e.month, e.total]));
    const history = monthly.map(m => {
      const operating = Number(expMap[m.month] || 0);
      const cogs = Number(cogsMap[m.month] || 0);
      return {
        month: m.month,
        revenue: Number(m.revenue),
        expenses: operating + cogs,
        operatingExpenses: operating,
        cogs,
        profit: Number(m.revenue) - (operating + cogs),
      };
    });

    const [expCats] = await pool.execute(
      "SELECT category, SUM(amount) AS total FROM expenses WHERE business_id = ? AND expense_date >= DATE_SUB(NOW(), INTERVAL 30 DAY) GROUP BY category",
      [bizId]
    );
    const totalRev = history.reduce((s, m) => s + m.revenue, 0) / (history.length || 1);

    const [products] = await pool.execute(
      'SELECT id, name, quantity, reorder_level, buy_price, sell_price, 0 AS avg_daily_sales FROM products WHERE business_id = ? AND is_active = 1',
      [bizId]
    );

    const salesForecast    = ai.forecastSales(history);
    const plForecast       = ai.forecastProfitLoss(history);
    const healthScore      = ai.businessHealthScore(history);
    const inventoryAdvices = ai.inventoryAdvice(products);
    const expenseAdvices   = ai.expenseAdvice(expCats, totalRev);
    const discountRecs     = ai.discountRecommendations(products);
    const recommendations  = ai.generateRecommendations(healthScore, salesForecast, inventoryAdvices, expenseAdvices);

    // Cache result
    await pool.execute(
      'INSERT INTO business_analytics (business_id, period_type, period_value, data_json) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE data_json=?, calculated_at=NOW()',
      [bizId, 'ai_analysis', new Date().toISOString().slice(0, 7), JSON.stringify({ healthScore, salesForecast, plForecast }), JSON.stringify({ healthScore, salesForecast, plForecast })]
    ).catch(() => {});

    res.json({ ok: true, healthScore, salesForecast, plForecast, inventoryAdvices, expenseAdvices, discountRecommendations: discountRecs, recommendations });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/reports/income-statement */
async function getIncomeStatement(req, res) {
  try {
    const { year = new Date().getFullYear(), month } = req.query;
    const bizId = req.user.business_id;
    let saleWhere = 'YEAR(s.sale_date) = ?';
    let expWhere = 'YEAR(e.expense_date) = ?';
    const salesParams = [bizId, year];
    const expenseParams = [bizId, year];
    const cogsParams = [bizId, year];
    if (month) {
      saleWhere += ' AND MONTH(s.sale_date) = ?';
      expWhere += ' AND MONTH(e.expense_date) = ?';
      salesParams.push(month);
      expenseParams.push(month);
      cogsParams.push(month);
    }

    const [[netRevenueRow]] = await pool.execute(
      `SELECT COALESCE(SUM(si.line_total),0) AS net_revenue
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE s.business_id = ? AND ${saleWhere}`,
      salesParams
    );
    const [[discountRow]] = await pool.execute(
      `SELECT COALESCE(SUM(s.discount_total),0) AS discounts
       FROM sales s
       WHERE s.business_id = ? AND ${saleWhere}`,
      salesParams
    );
    const [expRows] = await pool.execute(
      `SELECT e.category, COALESCE(SUM(e.amount),0) AS total
       FROM expenses e
       WHERE e.business_id = ? AND ${expWhere}
       GROUP BY e.category`,
      expenseParams
    );
    const [[cogsRow]] = await pool.execute(
      `SELECT COALESCE(SUM(si.quantity * p.buy_price),0) AS cogs
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.id
       JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ? AND ${saleWhere}`,
      cogsParams
    );
    const [[productRow]] = await pool.execute(
      'SELECT COUNT(*) AS totalProducts FROM products WHERE business_id = ? AND is_active = 1',
      [bizId]
    );

    const netRevenue = Number(netRevenueRow?.net_revenue || 0);
    const discounts = Number(discountRow?.discounts || 0);
    const revenue = netRevenue + discounts;
    const operatingExpenses = expRows.reduce((s, e) => s + Number(e.total), 0);
    const cogs = Number(cogsRow?.cogs || 0);
    const grossProfit = netRevenue - cogs;
    const totalExp = operatingExpenses + cogs;
    const netProfit = grossProfit - operatingExpenses;

    res.json({
      ok: true,
      revenue,
      netRevenue,
      discounts,
      cogs,
      grossProfit,
      expenses: expRows,
      operatingExpenses,
      totalExpenses: totalExp,
      netProfit,
      totalProducts: Number(productRow?.totalProducts || 0),
      margin: revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0,
    });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/reports/blockchain-audit */
async function getBlockchainAudit(req, res) {
  try {
    const chain = await getChain(req.user.business_id, 100);
    res.json({ ok: true, chain });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** POST /api/reports/send-whatsapp — Admin sends report to self */
async function sendWhatsAppReport(req, res) {
  try {
    const bizId = req.user.business_id;
    const [[biz]] = await pool.execute('SELECT name, whatsapp_number FROM businesses WHERE id = ?', [bizId]);
    const [[monthData]] = await pool.execute(
      `SELECT COALESCE(SUM(si.line_total),0) AS revenue,
              COUNT(DISTINCT s.id) AS sales
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       WHERE s.business_id = ? AND MONTH(s.sale_date)=MONTH(NOW())`,
      [bizId]
    );
    const [[expData]] = await pool.execute(
      "SELECT COALESCE(SUM(amount),0) AS total FROM expenses WHERE business_id = ? AND MONTH(expense_date)=MONTH(NOW())",
      [bizId]
    );
    const [[cogsData]] = await pool.execute(
      `SELECT COALESCE(SUM(si.quantity * p.buy_price),0) AS total
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.id
       JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ? AND MONTH(s.sale_date)=MONTH(NOW())`,
      [bizId]
    );
    const operatingExpenses = Number(expData.total || 0);
    const cogs = Number(cogsData.total || 0);
    const report = {
      period: new Date().toISOString().slice(0, 7),
      revenue: monthData.revenue,
      sales: monthData.sales,
      expenses: operatingExpenses + cogs,
      operatingExpenses,
      cogs,
      profit: Number(monthData.revenue || 0) - (operatingExpenses + cogs),
    };
    await sendBusinessReport(biz.whatsapp_number || req.user.phone, report, bizId);
    res.json({ ok: true, message: 'Report sent via WhatsApp.' });
  } catch (err) { res.status(500).json({ ok: false, message: err.message }); }
}

/** GET /api/reports/profit-loss — Detailed profit/loss statement with comparison */
async function getProfitLossReport(req, res) {
  try {
    const { year = new Date().getFullYear(), month } = req.query;
    const bizId = req.user.business_id;

    // Build WHERE clauses
    let saleWhere = 'YEAR(s.sale_date) = ? AND s.business_id = ?';
    let expWhere = 'YEAR(e.expense_date) = ? AND e.business_id = ?';
    const params = [year, bizId];
    const expParams = [year, bizId];

    if (month) {
      saleWhere += ` AND MONTH(s.sale_date) = ${month}`;
      expWhere += ` AND MONTH(e.expense_date) = ${month}`;
    }

    // Current period data
    const [[revenue]] = await pool.execute(
      `SELECT COALESCE(SUM(si.line_total), 0) AS total FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id WHERE ${saleWhere}`,
      params
    );

    const [[discounts]] = await pool.execute(
      `SELECT COALESCE(SUM(s.discount_total), 0) AS total FROM sales s
       WHERE ${saleWhere}`,
      params
    );

    const [[cogs]] = await pool.execute(
      `SELECT COALESCE(SUM(si.quantity * p.buy_price), 0) AS total
       FROM sales s
       JOIN sale_items si ON si.sale_id = s.id
       JOIN products p ON p.id = si.product_id
       WHERE ${saleWhere}`,
      params
    );

    const [expenses] = await pool.execute(
      `SELECT category, COALESCE(SUM(amount), 0) AS total FROM expenses
       WHERE ${expWhere} GROUP BY category ORDER BY total DESC`,
      expParams
    );

    const netRevenue = Number(revenue?.total || 0);
    const totalDiscounts = Number(discounts?.total || 0);
    const totalCogs = Number(cogs?.total || 0);
    const operatingExpenses = expenses.reduce((sum, e) => sum + Number(e.total), 0);

    const grossProfit = netRevenue - totalCogs;
    const netProfit = grossProfit - operatingExpenses;
    const grossMargin = netRevenue > 0 ? ((grossProfit / netRevenue) * 100).toFixed(2) : 0;
    const netMargin = netRevenue > 0 ? ((netProfit / netRevenue) * 100).toFixed(2) : 0;

    res.json({
      ok: true,
      period: { year, month: month || 'full-year' },
      revenue: {
        gross: netRevenue + totalDiscounts,
        netAfterDiscounts: netRevenue,
        discounts: totalDiscounts,
      },
      costOfGoodsSold: {
        total: totalCogs,
        percentage: netRevenue > 0 ? ((totalCogs / netRevenue) * 100).toFixed(2) : 0,
      },
      grossProfit: {
        amount: grossProfit,
        percentage: grossMargin,
      },
      operatingExpenses: {
        total: operatingExpenses,
        breakdown: expenses,
        percentage: netRevenue > 0 ? ((operatingExpenses / netRevenue) * 100).toFixed(2) : 0,
      },
      netProfit: {
        amount: netProfit,
        percentage: netMargin,
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** GET /api/reports/product-profit-analysis — Profit margin by product */
async function getProductProfitAnalysis(req, res) {
  try {
    const { year = new Date().getFullYear(), month } = req.query;
    const bizId = req.user.business_id;

    let dateWhere = 'YEAR(s.sale_date) = ?';
    const params = [bizId, year];

    if (month) {
      dateWhere += ` AND MONTH(s.sale_date) = ${month}`;
    }

    const [products] = await pool.execute(
      `SELECT 
        p.id,
        p.name,
        p.sku,
        p.buy_price,
        p.sell_price,
        COUNT(DISTINCT si.id) AS times_sold,
        COALESCE(SUM(si.quantity), 0) AS total_quantity,
        COALESCE(SUM(si.line_total), 0) AS total_revenue,
        COALESCE(SUM(si.quantity * p.buy_price), 0) AS total_cogs,
        COALESCE(SUM(si.quantity * p.buy_price), 0) AS total_cost
       FROM products p
       LEFT JOIN sale_items si ON si.product_id = p.id
       LEFT JOIN sales s ON s.id = si.sale_id AND s.business_id = ? AND ${dateWhere}
       WHERE p.business_id = ? AND p.is_active = 1
       GROUP BY p.id, p.name, p.sku, p.buy_price, p.sell_price
       ORDER BY total_revenue DESC`,
      [bizId, bizId, year]
    );

    const analysis = products.map(p => ({
      productId: p.id,
      name: p.name,
      sku: p.sku,
      buyPrice: Number(p.buy_price),
      sellPrice: Number(p.sell_price),
      timesSold: p.times_sold,
      quantitySold: Number(p.total_quantity),
      revenue: Number(p.total_revenue),
      costOfGoodsSold: Number(p.total_cogs),
      profit: Number(p.total_revenue) - Number(p.total_cogs),
      profitMargin: Number(p.total_revenue) > 0
        ? (((Number(p.total_revenue) - Number(p.total_cogs)) / Number(p.total_revenue)) * 100).toFixed(2)
        : 0,
    }));

    res.json({
      ok: true,
      period: { year, month: month || 'full-year' },
      products: analysis,
      summary: {
        totalProducts: analysis.length,
        topByProfit: analysis.sort((a, b) => b.profit - a.profit).slice(0, 5),
        topByMargin: analysis.sort((a, b) => parseFloat(b.profitMargin) - parseFloat(a.profitMargin)).slice(0, 5),
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

/** GET /api/reports/monthly-comparison — Compare this month with previous month */
async function getMonthlyComparison(req, res) {
  try {
    const bizId = req.user.business_id;
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    // Current month
    const [[currentData]] = await pool.execute(
      `SELECT 
        COALESCE(SUM(si.line_total), 0) AS revenue,
        COALESCE(SUM(si.quantity * p.buy_price), 0) AS cogs,
        COUNT(DISTINCT s.id) AS sales_count
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       LEFT JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ? AND YEAR(s.sale_date) = ? AND MONTH(s.sale_date) = ?`,
      [bizId, currentYear, currentMonth]
    );

    // Last month
    let lastYear = currentYear;
    let lastMonth = currentMonth - 1;
    if (lastMonth === 0) {
      lastMonth = 12;
      lastYear = currentYear - 1;
    }

    const [[lastData]] = await pool.execute(
      `SELECT 
        COALESCE(SUM(si.line_total), 0) AS revenue,
        COALESCE(SUM(si.quantity * p.buy_price), 0) AS cogs,
        COUNT(DISTINCT s.id) AS sales_count
       FROM sales s
       LEFT JOIN sale_items si ON si.sale_id = s.id
       LEFT JOIN products p ON p.id = si.product_id
       WHERE s.business_id = ? AND YEAR(s.sale_date) = ? AND MONTH(s.sale_date) = ?`,
      [bizId, lastYear, lastMonth]
    );

    // Operating expenses for comparison
    const [[currentExpense]] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM expenses
       WHERE business_id = ? AND YEAR(expense_date) = ? AND MONTH(expense_date) = ?`,
      [bizId, currentYear, currentMonth]
    );

    const [[lastExpense]] = await pool.execute(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM expenses
       WHERE business_id = ? AND YEAR(expense_date) = ? AND MONTH(expense_date) = ?`,
      [bizId, lastYear, lastMonth]
    );

    const curr = {
      revenue: Number(currentData?.revenue || 0),
      cogs: Number(currentData?.cogs || 0),
      expenses: Number(currentExpense?.total || 0),
      salesCount: currentData?.sales_count || 0,
    };

    const prev = {
      revenue: Number(lastData?.revenue || 0),
      cogs: Number(lastData?.cogs || 0),
      expenses: Number(lastExpense?.total || 0),
      salesCount: lastData?.sales_count || 0,
    };

    curr.profit = curr.revenue - curr.cogs - curr.expenses;
    prev.profit = prev.revenue - prev.cogs - prev.expenses;

    const revenueChange = prev.revenue > 0 ? (((curr.revenue - prev.revenue) / prev.revenue) * 100).toFixed(2) : 0;
    const profitChange = prev.profit > 0 ? (((curr.profit - prev.profit) / prev.profit) * 100).toFixed(2) : 0;

    res.json({
      ok: true,
      current: {
        month: `${currentYear}-${String(currentMonth).padStart(2, '0')}`,
        ...curr,
        margin: curr.revenue > 0 ? ((curr.profit / curr.revenue) * 100).toFixed(2) : 0,
      },
      previous: {
        month: `${lastYear}-${String(lastMonth).padStart(2, '0')}`,
        ...prev,
        margin: prev.revenue > 0 ? ((prev.profit / prev.revenue) * 100).toFixed(2) : 0,
      },
      comparison: {
        revenueChange,
        profitChange,
        revenueChangeAbs: curr.revenue - prev.revenue,
        profitChangeAbs: curr.profit - prev.profit,
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
}

module.exports = { getDashboard, getAiAnalysis, getIncomeStatement, getBlockchainAudit, sendWhatsAppReport, getProfitLossReport, getProductProfitAnalysis, getMonthlyComparison };
