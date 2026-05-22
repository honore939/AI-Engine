'use strict';
/**
 * backend/src/models/aiModel.js
 * OptiFinance Statistical AI Model — pure JS, no TensorFlow dependency.
 * Implements: linear regression, moving averages, seasonal forecasting,
 * anomaly detection, profit/loss prediction, expense advice,
 * inventory strategy, customer discount recommendations.
 */

// ── Core Math ─────────────────────────────────────────────────────────────────

function mean(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }
function std(arr) {
  const m = mean(arr);
  return Math.sqrt(arr.map(x => Math.pow(x - m, 2)).reduce((a, b) => a + b, 0) / arr.length);
}

function linearRegression(values) {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] || 0, r2: 0, predict: () => values[0] || 0 };
  const x = values.map((_, i) => i);
  const y = values;
  const sumX  = x.reduce((a, b) => a + b, 0);
  const sumY  = y.reduce((a, b) => a + b, 0);
  const sumXY = x.map((xi, i) => xi * y[i]).reduce((a, b) => a + b, 0);
  const sumXX = x.map(xi => xi * xi).reduce((a, b) => a + b, 0);
  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  // R-squared
  const yMean = mean(y);
  const ssTot = y.map(yi => Math.pow(yi - yMean, 2)).reduce((a, b) => a + b, 0);
  const ssRes = y.map((yi, i) => Math.pow(yi - (slope * i + intercept), 2)).reduce((a, b) => a + b, 0);
  const r2    = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { slope, intercept, r2, predict: (xi) => slope * xi + intercept };
}

function movingAverage(values, window = 3) {
  return values.map((_, i) => {
    if (i < window - 1) return null;
    return mean(values.slice(i - window + 1, i + 1));
  }).filter(v => v !== null);
}

function exponentialSmoothing(values, alpha = 0.3) {
  if (!values.length) return [];
  const result = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(alpha * values[i] + (1 - alpha) * result[i - 1]);
  }
  return result;
}

// ── Sales Forecasting ─────────────────────────────────────────────────────────

/**
 * Forecast future sales revenue for the next N months.
 * @param {Array<{month: string, revenue: number}>} history
 * @param {number} horizon  months to forecast
 */
function forecastSales(history, horizon = 3) {
  if (!history.length) return [];
  const values = history.map(h => h.revenue);
  const reg    = linearRegression(values);
  const smooth = exponentialSmoothing(values);
  const lastSmooth = smooth[smooth.length - 1];
  const n = values.length;

  const forecasts = [];
  for (let i = 1; i <= horizon; i++) {
    const regVal    = reg.predict(n + i - 1);
    const trendVal  = lastSmooth + reg.slope * i;
    const predicted = Math.max(0, (regVal * 0.4 + trendVal * 0.6));
    const confidence = Math.min(95, Math.max(50, reg.r2 * 100 - i * 5));
    const lastMonth = new Date(history[history.length - 1].month + '-01');
    lastMonth.setMonth(lastMonth.getMonth() + i);
    forecasts.push({
      month:      lastMonth.toISOString().slice(0, 7),
      predicted:  Math.round(predicted),
      confidence: Math.round(confidence),
      trend:      reg.slope > 0 ? 'up' : reg.slope < 0 ? 'down' : 'stable',
    });
  }
  return forecasts;
}

// ── Profit / Loss Prediction ───────────────────────────────────────────────────

/**
 * @param {Array<{month: string, revenue: number, expenses: number}>} history
 * @param {number} horizon
 */
function forecastProfitLoss(history, horizon = 3) {
  if (!history.length) return [];
  const revenues  = history.map(h => h.revenue);
  const expenses  = history.map(h => h.expenses);
  const profits   = history.map(h => h.revenue - h.expenses);
  const revReg    = linearRegression(revenues);
  const expReg    = linearRegression(expenses);
  const n         = history.length;

  return Array.from({ length: horizon }, (_, i) => {
    const month = new Date(history[history.length - 1].month + '-01');
    month.setMonth(month.getMonth() + i + 1);
    const rev  = Math.max(0, revReg.predict(n + i));
    const exp  = Math.max(0, expReg.predict(n + i));
    const profit = rev - exp;
    return {
      month:    month.toISOString().slice(0, 7),
      revenue:  Math.round(rev),
      expenses: Math.round(exp),
      profit:   Math.round(profit),
      margin:   rev > 0 ? Math.round((profit / rev) * 100) : 0,
      trend:    expReg.slope > revReg.slope ? 'deteriorating' : 'improving',
    };
  });
}

// ── Price Prediction ──────────────────────────────────────────────────────────

/**
 * Recommend optimal selling price based on cost + margin + quantity.
 * @param {object} product
 * @param {number} quantity  quantity customer wants to buy
 */
function predictOptimalPrice(product, quantity = 1) {
  const { buy_price, sell_price, min_price } = product;
  const baseMargin = sell_price > 0 ? ((sell_price - buy_price) / sell_price) : 0.3;

  // Bulk discount schedule
  let discountPct = 0;
  if (quantity >= 100) discountPct = 0.15;
  else if (quantity >= 50) discountPct = 0.10;
  else if (quantity >= 20) discountPct = 0.07;
  else if (quantity >= 10) discountPct = 0.05;

  const suggestedPrice = Math.max(min_price || buy_price * 1.1, sell_price * (1 - discountPct));
  const margin = ((suggestedPrice - buy_price) / suggestedPrice) * 100;

  return {
    suggestedPrice: Math.round(suggestedPrice * 100) / 100,
    discountPct:    Math.round(discountPct * 100),
    margin:         Math.round(margin),
    minAllowed:     min_price || null,
    advice: discountPct > 0
      ? `Bulk discount of ${Math.round(discountPct * 100)}% applied for qty ${quantity}. Margin: ${Math.round(margin)}%.`
      : `Standard price. Margin: ${Math.round(margin)}%.`,
  };
}

// ── Anomaly Detection ─────────────────────────────────────────────────────────

/**
 * Detect anomalous values using Z-score (threshold = 2.0).
 */
function detectAnomalies(values, labels, threshold = 2.0) {
  if (values.length < 3) return [];
  const m = mean(values);
  const s = std(values) || 1;
  return values
    .map((v, i) => ({ value: v, label: labels[i], zScore: Math.abs((v - m) / s) }))
    .filter(a => a.zScore >= threshold)
    .map(a => ({
      label:  a.label,
      value:  a.value,
      zScore: Math.round(a.zScore * 100) / 100,
      type:   a.value > m ? 'unusually_high' : 'unusually_low',
    }));
}

// ── Inventory Strategy ────────────────────────────────────────────────────────

/**
 * @param {Array<{id, name, quantity, reorder_level, buy_price, avg_daily_sales}>} products
 */
function inventoryAdvice(products) {
  const advice = [];
  for (const p of products) {
    const daysRemaining = p.avg_daily_sales > 0 ? Math.floor(p.quantity / p.avg_daily_sales) : Infinity;
    if (p.quantity <= 0) {
      advice.push({ productId: p.id, name: p.name, priority: 'critical', message: `OUT OF STOCK. Reorder immediately.`, daysRemaining: 0 });
    } else if (p.quantity <= p.reorder_level) {
      advice.push({ productId: p.id, name: p.name, priority: 'high', message: `Low stock: ${p.quantity} units (~${daysRemaining} days). Reorder now.`, daysRemaining });
    } else if (daysRemaining < 14) {
      advice.push({ productId: p.id, name: p.name, priority: 'medium', message: `Stock runs out in ~${daysRemaining} days. Plan reorder.`, daysRemaining });
    } else if (daysRemaining > 90) {
      advice.push({ productId: p.id, name: p.name, priority: 'low', message: `Overstocked (~${daysRemaining} days). Consider promotions to reduce inventory.`, daysRemaining });
    }
  }
  return advice.sort((a, b) => ['critical','high','medium','low'].indexOf(a.priority) - ['critical','high','medium','low'].indexOf(b.priority));
}

// ── Expense Advice ────────────────────────────────────────────────────────────

/**
 * @param {Array<{category, total}>} expensesByCategory
 * @param {number} totalRevenue
 */
function expenseAdvice(expensesByCategory, totalRevenue) {
  const benchmarks = {
    'Rent':         0.10,
    'Salaries':     0.25,
    'Marketing':    0.08,
    'Utilities':    0.05,
    'Transport':    0.05,
    'Supplies':     0.07,
  };
  const advice = [];
  const totalExpenses = expensesByCategory.reduce((s, e) => s + e.total, 0);
  const overallRatio  = totalRevenue > 0 ? totalExpenses / totalRevenue : 1;

  if (overallRatio > 0.85) {
    advice.push({ type: 'critical', message: `Total expenses are ${Math.round(overallRatio * 100)}% of revenue. Urgent cost reduction needed.` });
  } else if (overallRatio > 0.70) {
    advice.push({ type: 'warning', message: `Expense ratio is ${Math.round(overallRatio * 100)}%. Target below 70% for healthy margins.` });
  }

  for (const e of expensesByCategory) {
    const ratio = totalRevenue > 0 ? e.total / totalRevenue : 0;
    const bench = benchmarks[e.category];
    if (bench && ratio > bench * 1.5) {
      advice.push({ type: 'warning', category: e.category, message: `${e.category} spending (${Math.round(ratio * 100)}%) is above benchmark (${Math.round(bench * 100)}%). Consider reducing.` });
    }
  }

  if (!advice.length) {
    advice.push({ type: 'success', message: `Expense ratios look healthy. Keep monitoring monthly.` });
  }
  return advice;
}

// ── Discount Recommendations (customer attraction) ────────────────────────────

/**
 * Recommend strategic discounts to attract customers.
 * @param {Array<{id, name, buy_price, sell_price, quantity, avg_daily_sales}>} products
 */
function discountRecommendations(products) {
  return products
    .filter(p => p.quantity > 0)
    .map(p => {
      const margin = p.sell_price > 0 ? ((p.sell_price - p.buy_price) / p.sell_price) : 0;
      const daysRemaining = p.avg_daily_sales > 0 ? p.quantity / p.avg_daily_sales : 999;
      let recommendedDiscount = 0;
      let reason = '';

      if (daysRemaining > 90 && margin > 0.3) {
        recommendedDiscount = Math.min(20, Math.round((margin - 0.2) * 100));
        reason = `Overstocked (${Math.round(daysRemaining)} days). Discount to clear.`;
      } else if (margin > 0.4) {
        recommendedDiscount = 10;
        reason = `High margin product. Safe to offer 10% loyalty discount.`;
      } else if (margin > 0.25) {
        recommendedDiscount = 5;
        reason = `Offer 5% group purchase discount to attract bulk buyers.`;
      }

      return recommendedDiscount > 0 ? {
        productId: p.id,
        name:      p.name,
        currentPrice: p.sell_price,
        discountPct: recommendedDiscount,
        discountedPrice: Math.round(p.sell_price * (1 - recommendedDiscount / 100) * 100) / 100,
        reason,
      } : null;
    })
    .filter(Boolean);
}

// ── Business Health Score ─────────────────────────────────────────────────────

/**
 * @param {Array<{revenue, expenses, sales_count}>} monthlyData  last 6 months
 */
function businessHealthScore(monthlyData) {
  if (!monthlyData.length) return { score: 0, grade: 'N/A', breakdown: {} };
  const revenues  = monthlyData.map(m => m.revenue);
  const expenses  = monthlyData.map(m => m.expenses);
  const profits   = monthlyData.map((m, i) => revenues[i] - expenses[i]);

  // Profitability (35%)
  const avgProfit    = mean(profits);
  const avgRevenue   = mean(revenues);
  const profitMargin = avgRevenue > 0 ? avgProfit / avgRevenue : 0;
  const profScore    = Math.min(100, Math.max(0, profitMargin * 200));

  // Growth (30%)
  const revReg   = linearRegression(revenues);
  const growthPct = avgRevenue > 0 ? (revReg.slope / avgRevenue) * 100 : 0;
  const growthScore = Math.min(100, Math.max(0, 50 + growthPct * 10));

  // Stability (20%)
  const revStd     = std(revenues);
  const cvRev      = avgRevenue > 0 ? revStd / avgRevenue : 1;
  const stabilityScore = Math.min(100, Math.max(0, (1 - cvRev) * 100));

  // Efficiency (15%)
  const avgExpRatio     = mean(monthlyData.map((m, i) => revenues[i] > 0 ? expenses[i] / revenues[i] : 1));
  const efficiencyScore = Math.min(100, Math.max(0, (1 - avgExpRatio) * 100));

  const score = Math.round(profScore * 0.35 + growthScore * 0.30 + stabilityScore * 0.20 + efficiencyScore * 0.15);
  const grade = score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F';

  return {
    score,
    grade,
    breakdown: {
      profitability: { score: Math.round(profScore), weight: 35, detail: `Margin: ${Math.round(profitMargin * 100)}%` },
      growth:        { score: Math.round(growthScore), weight: 30, detail: `Trend: ${revReg.slope > 0 ? '+' : ''}${Math.round(growthPct)}%/mo` },
      stability:     { score: Math.round(stabilityScore), weight: 20, detail: `CV: ${Math.round(cvRev * 100)}%` },
      efficiency:    { score: Math.round(efficiencyScore), weight: 15, detail: `Exp ratio: ${Math.round(avgExpRatio * 100)}%` },
    },
  };
}

// ── Strategic Recommendations ─────────────────────────────────────────────────

function generateRecommendations(healthScore, salesForecast, inventoryAdvices, expenseAdvices) {
  const recs = [];

  if (healthScore.score < 50) {
    recs.push({ priority: 1, type: 'critical', title: 'Business Health Critical', message: `Score: ${healthScore.score}/100 (${healthScore.grade}). Immediately review expenses and sales strategy.` });
  }

  const criticalInventory = inventoryAdvices.filter(a => a.priority === 'critical');
  if (criticalInventory.length) {
    recs.push({ priority: 2, type: 'warning', title: 'Out-of-Stock Alert', message: `${criticalInventory.length} product(s) are out of stock. Reorder: ${criticalInventory.map(a => a.name).join(', ')}.` });
  }

  const criticalExpenses = expenseAdvices.filter(a => a.type === 'critical');
  if (criticalExpenses.length) {
    recs.push({ priority: 2, type: 'warning', title: 'High Expense Ratio', message: criticalExpenses[0].message });
  }

  if (salesForecast.length && salesForecast[0].trend === 'down') {
    recs.push({ priority: 3, type: 'info', title: 'Declining Sales Trend', message: `Sales forecast shows a downward trend. Consider promotions or new marketing strategies.` });
  }

  if (!recs.length) {
    recs.push({ priority: 5, type: 'success', title: 'Business On Track', message: `All key metrics look healthy. Continue monitoring and optimizing.` });
  }

  return recs.sort((a, b) => a.priority - b.priority);
}

module.exports = {
  forecastSales,
  forecastProfitLoss,
  predictOptimalPrice,
  detectAnomalies,
  inventoryAdvice,
  expenseAdvice,
  discountRecommendations,
  businessHealthScore,
  generateRecommendations,
  movingAverage,
  linearRegression,
};
