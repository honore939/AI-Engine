function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/**
 * ml.ts
 * Machine-learning service using TensorFlow.js.
 * Provides sales forecasting, trend analysis, anomaly detection,
 * business-health scoring, and decision recommendations.
 */
import * as tf from '@tensorflow/tfjs';

// ─── Types ────────────────────────────────────────────────────────────────────

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalize(values) {
  var min = Math.min(...values);
  var max = Math.max(...values);
  var range = max - min || 1;
  return {
    normalized: values.map(v => (v - min) / range),
    min,
    max
  };
}
function denormalize(value, min, max) {
  return value * (max - min) + min;
}
function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}
function stdDev(arr) {
  var m = mean(arr);
  return Math.sqrt(arr.reduce((sum, v) => sum + (v - m) ** 2, 0) / arr.length);
}
function linearRegression(xs, ys) {
  var n = xs.length;
  var xm = mean(xs);
  var ym = mean(ys);
  var num = xs.reduce((sum, x, i) => sum + (x - xm) * (ys[i] - ym), 0);
  var den = xs.reduce((sum, x) => sum + (x - xm) ** 2, 0);
  var slope = den === 0 ? 0 : num / den;
  var intercept = ym - slope * xm;
  var yHat = xs.map(x => slope * x + intercept);
  var ssTot = ys.reduce((s, y) => s + (y - ym) ** 2, 0);
  var ssRes = ys.reduce((s, y, i) => s + (y - yHat[i]) ** 2, 0);
  var r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return {
    slope,
    intercept,
    r2
  };
}
var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function nextMonthLabel(last) {
  var idx = MONTH_NAMES.indexOf(last);
  if (idx === -1) return 'Next';
  return MONTH_NAMES[(idx + 1) % 12];
}

// ─── TF-powered forecasting ───────────────────────────────────────────────────

/**
 * Train a small dense network and forecast the next `horizon` values.
 * Falls back to linear regression when data is insufficient.
 */
function tfForecast(_x, _x2) {
  return _tfForecast.apply(this, arguments);
} // ─── Public API ───────────────────────────────────────────────────────────────
/**
 * Forecast revenue, expenses and profit for the next `horizon` months.
 */
function _tfForecast() {
  _tfForecast = _asyncToGenerator(function* (values, horizon) {
    if (values.length < 4) {
      // Insufficient data → use linear regression
      var _xs = values.map((_, i) => i);
      var _linearRegression7 = linearRegression(_xs, values),
        slope = _linearRegression7.slope,
        intercept = _linearRegression7.intercept;
      return Array.from({
        length: horizon
      }, (_, i) => Math.max(0, slope * (values.length + i) + intercept));
    }
    var _normalize = normalize(values),
      normalized = _normalize.normalized,
      min = _normalize.min,
      max = _normalize.max;

    // Build supervised pairs: [t-2, t-1] → t
    var X = [];
    var Y = [];
    for (var i = 2; i < normalized.length; i++) {
      X.push([normalized[i - 2], normalized[i - 1]]);
      Y.push(normalized[i]);
    }
    var xs = tf.tensor2d(X);
    var ys = tf.tensor2d(Y, [Y.length, 1]);
    var model = tf.sequential({
      layers: [tf.layers.dense({
        units: 8,
        activation: 'relu',
        inputShape: [2]
      }), tf.layers.dense({
        units: 1
      })]
    });
    model.compile({
      optimizer: tf.train.adam(0.02),
      loss: 'meanSquaredError'
    });
    yield model.fit(xs, ys, {
      epochs: 150,
      verbose: 0
    });
    var predictions = [];
    var window = normalized.slice(-2);
    for (var _i = 0; _i < horizon; _i++) {
      var input = tf.tensor2d([window]);
      var rawOut = model.predict(input);
      var pred = (yield rawOut.data())[0];
      predictions.push(Math.max(0, denormalize(pred, min, max)));
      window = [window[1], pred];
      rawOut.dispose();
      input.dispose();
    }
    xs.dispose();
    ys.dispose();
    model.dispose();
    return predictions;
  });
  return _tfForecast.apply(this, arguments);
}
export function forecastRevenue(_x3) {
  return _forecastRevenue.apply(this, arguments);
}

/**
 * Detect anomalous values in a numeric series using Z-score (|z| > 2.5).
 */
function _forecastRevenue() {
  _forecastRevenue = _asyncToGenerator(function* (history) {
    var horizon = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 3;
    if (history.length === 0) return [];
    var revenues = history.map(d => d.revenue);
    var expenses = history.map(d => d.expenses);
    var _yield$Promise$all = yield Promise.all([tfForecast(revenues, horizon), tfForecast(expenses, horizon)]),
      _yield$Promise$all2 = _slicedToArray(_yield$Promise$all, 2),
      revPreds = _yield$Promise$all2[0],
      expPreds = _yield$Promise$all2[1];

    // Compute confidence from R² of linear trend on existing data
    var xs = revenues.map((_, i) => i);
    var _linearRegression8 = linearRegression(xs, revenues),
      r2 = _linearRegression8.r2;
    var confidence = Math.min(0.95, Math.max(0.30, (r2 + 1) / 2));
    var labels = history.map(d => d.month);
    return Array.from({
      length: horizon
    }, (_, i) => {
      var prevLabel = i === 0 ? labels[labels.length - 1] : MONTH_NAMES[(MONTH_NAMES.indexOf(revPreds[i - 1]) + 1) % 12];
      // Simple label chaining
      var lastLabel = i === 0 ? labels[labels.length - 1] : "M".concat(history.length + i);
      var label = nextMonthLabel(i === 0 ? labels[labels.length - 1] : "M".concat(i - 1));
      return {
        month: MONTH_NAMES[(MONTH_NAMES.indexOf(labels[labels.length - 1]) + i + 1) % 12],
        predictedRevenue: Math.round(revPreds[i]),
        predictedExpenses: Math.round(expPreds[i]),
        predictedProfit: Math.round(revPreds[i] - expPreds[i]),
        confidence: parseFloat(confidence.toFixed(2))
      };
    });
  });
  return _forecastRevenue.apply(this, arguments);
}
export function detectAnomalies(values, labels, seriesName) {
  var m = mean(values);
  var sd = stdDev(values) || 1;
  return values.map((v, i) => {
    var zScore = (v - m) / sd;
    var isAnomaly = Math.abs(zScore) > 2.5;
    return {
      index: i,
      value: v,
      isAnomaly,
      zScore: parseFloat(zScore.toFixed(2)),
      description: isAnomaly ? "".concat(seriesName, " in ").concat(labels[i], " is ").concat(zScore > 0 ? 'unusually high' : 'unusually low', " (z=").concat(zScore.toFixed(1), ")") : ''
    };
  }).filter(r => r.isAnomaly);
}

/**
 * Compute a composite business health score (0–100).
 */
export function computeHealthScore(history) {
  if (history.length === 0) {
    return {
      overall: 0,
      profitability: 0,
      growth: 0,
      stability: 0,
      efficiency: 0,
      label: 'Poor',
      color: '#EF4444'
    };
  }
  var profits = history.map(d => d.profit);
  var revenues = history.map(d => d.revenue);
  var xs = profits.map((_, i) => i);

  // 1. Profitability – average profit margin
  var avgMargin = mean(history.map(d => d.revenue > 0 ? d.profit / d.revenue : 0));
  var profitability = Math.min(100, Math.max(0, avgMargin * 200)); // 50% margin → 100

  // 2. Growth – slope of profit trend, normalised
  var _linearRegression = linearRegression(xs, profits),
    pSlope = _linearRegression.slope;
  var _linearRegression2 = linearRegression(xs, revenues),
    rSlope = _linearRegression2.slope;
  var growth = Math.min(100, Math.max(0, 50 + pSlope / (mean(profits) || 1) * 200));

  // 3. Stability – inverse of coefficient of variation of profit
  var cv = stdDev(profits) / (Math.abs(mean(profits)) || 1);
  var stability = Math.min(100, Math.max(0, 100 - cv * 50));

  // 4. Efficiency – revenue growth vs expense growth
  var _linearRegression3 = linearRegression(xs, history.map(d => d.expenses)),
    eSlope = _linearRegression3.slope;
  var efficiency = rSlope > eSlope ? Math.min(100, 50 + (rSlope - eSlope) / (mean(revenues) || 1) * 500) : Math.max(0, 50 - (eSlope - rSlope) / (mean(revenues) || 1) * 500);
  var overall = Math.round(profitability * 0.35 + growth * 0.30 + stability * 0.20 + efficiency * 0.15);
  var label = overall >= 75 ? 'Excellent' : overall >= 55 ? 'Good' : overall >= 35 ? 'Fair' : 'Poor';
  var color = label === 'Excellent' ? '#10B981' : label === 'Good' ? '#3B82F6' : label === 'Fair' ? '#F59E0B' : '#EF4444';
  return {
    overall,
    profitability: Math.round(profitability),
    growth: Math.round(growth),
    stability: Math.round(stability),
    efficiency: Math.round(efficiency),
    label,
    color
  };
}

/**
 * Generate data-driven business recommendations.
 */
export function generateRecommendations(history) {
  if (history.length < 2) return [];
  var recs = [];
  var revenues = history.map(d => d.revenue);
  var expenses = history.map(d => d.expenses);
  var profits = history.map(d => d.profit);
  var xs = revenues.map((_, i) => i);
  var _linearRegression4 = linearRegression(xs, revenues),
    rSlope = _linearRegression4.slope;
  var _linearRegression5 = linearRegression(xs, expenses),
    eSlope = _linearRegression5.slope;
  var _linearRegression6 = linearRegression(xs, profits),
    pSlope = _linearRegression6.slope;
  var avgMargin = mean(history.map(d => d.revenue > 0 ? d.profit / d.revenue : 0));
  var lastMonth = history[history.length - 1];
  var prevMonth = history[history.length - 2];

  // Revenue declining
  if (rSlope < 0) {
    recs.push({
      category: 'Revenue',
      priority: 'High',
      title: 'Revenue Declining',
      detail: "Revenue has been trending down by ~$".concat(Math.abs(Math.round(rSlope)), "/month."),
      action: 'Increase marketing spend, introduce promotions, or diversify product range.'
    });
  }

  // Expenses growing faster than revenue
  if (eSlope > rSlope) {
    recs.push({
      category: 'Expenses',
      priority: 'High',
      title: 'Expenses Outpacing Revenue',
      detail: "Expenses grow $".concat(Math.round(eSlope - rSlope), "/month faster than revenue."),
      action: 'Review variable costs, renegotiate supplier contracts, or cut non-essential spend.'
    });
  }

  // Low profit margin
  if (avgMargin < 0.20) {
    recs.push({
      category: 'Revenue',
      priority: 'Medium',
      title: 'Low Profit Margin',
      detail: "Average margin is ".concat((avgMargin * 100).toFixed(1), "% \u2014 below the 20% benchmark."),
      action: 'Review pricing strategy and reduce COGS through bulk purchasing or supplier negotiation.'
    });
  }

  // Strong growth — scale up
  if (pSlope > 0 && rSlope > 0) {
    recs.push({
      category: 'Growth',
      priority: 'Medium',
      title: 'Positive Growth Trend',
      detail: "Business is growing at ~$".concat(Math.round(rSlope), "/month in revenue."),
      action: 'Consider reinvesting profits into inventory or marketing to capitalise on momentum.'
    });
  }

  // Month-on-month profit drop
  if (lastMonth.profit < prevMonth.profit * 0.8) {
    recs.push({
      category: 'Risk',
      priority: 'High',
      title: 'Sharp Profit Drop',
      detail: "Profit fell ".concat(((prevMonth.profit - lastMonth.profit) / prevMonth.profit * 100).toFixed(0), "% last month."),
      action: 'Investigate root cause — check for one-off expenses, inventory shrinkage, or pricing issues.'
    });
  }

  // Stable & healthy
  if (recs.length === 0) {
    recs.push({
      category: 'Growth',
      priority: 'Low',
      title: 'Business is Stable',
      detail: 'No critical issues detected in the current data window.',
      action: 'Focus on incremental improvements: loyalty programmes, upselling, and operational efficiency.'
    });
  }
  return recs;
}

/**
 * Simple moving-average smoothing for chart display.
 */
export function movingAverage(values) {
  var window = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 3;
  return values.map((_, i) => {
    var start = Math.max(0, i - window + 1);
    var slice = values.slice(start, i + 1);
    return mean(slice);
  });
}