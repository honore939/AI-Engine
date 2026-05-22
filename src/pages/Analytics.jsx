import { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, LineElement, PointElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import {
  Brain, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle, Activity, Target, Lightbulb,
  RefreshCw, Package, DollarSign, ShieldCheck,
  ChevronDown, ChevronUp, Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { reportsApi } from '../services/api';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler);

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(Number(v) || 0);

const GRADE_COLOR = { A: 'text-green-600', B: 'text-blue-600', C: 'text-amber-500', D: 'text-orange-600', F: 'text-red-600', 'N/A': 'text-gray-400' };
const PRIORITY_COLOR = { critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' };
const ADVICE_COLOR = { critical: 'border-red-400 bg-red-50 dark:bg-red-900/20', warning: 'border-amber-400 bg-amber-50 dark:bg-amber-900/20', success: 'border-green-400 bg-green-50 dark:bg-green-900/20' };
const ADVICE_ICON = { critical: <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />, warning: <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />, success: <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" /> };

// Score ring component
function ScoreRing({ score, label, color }) {
  const stroke = 10;
  const r = 36;
  const circ = 2 * Math.PI * r;
  const dash = circ * (score / 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} strokeWidth={stroke} stroke="#E5E7EB" fill="none" />
        <circle cx="44" cy="44" r={r} strokeWidth={stroke} stroke={color} fill="none"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 44 44)" />
        <text x="44" y="48" textAnchor="middle" fontSize="18" fontWeight="bold" fill={color}>{score}</text>
      </svg>
      <span className="text-xs text-gray-500 dark:text-gray-400 text-center leading-tight">{label}</span>
    </div>
  );
}

// Collapsible section
function Section({ title, icon, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card>
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors rounded-t-xl">
        <div className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
          {icon}
          {title}
        </div>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
      </button>
      {open && <CardContent>{children}</CardContent>}
    </Card>
  );
}

export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [horizon, setHorizon] = useState(3);          // forecast months
  const [activeTab, setActiveTab] = useState('sales'); // sales | pl | health

  async function load() {
    setLoading(true);
    try {
      const res = await reportsApi.aiAnalysis();
      if (res?.ok) {
        setData(res);
      } else {
        toast.error(res?.message || 'Failed to load ML analysis.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load ML analysis.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Brain className="h-12 w-12 text-blue-500 animate-pulse" />
        <p className="text-gray-500 dark:text-gray-400 text-lg">Running ML analysis on your business data...</p>
        <p className="text-gray-400 text-sm">Linear regression · Exponential smoothing · Anomaly detection</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertTriangle className="h-10 w-10 text-amber-500" />
        <p className="text-gray-600 dark:text-gray-300">No analysis data available.</p>
        <Button onClick={load}>Try Again</Button>
      </div>
    );
  }

  const {
    healthScore = {},
    salesForecast = [],
    plForecast = [],
    inventoryAdvices = [],
    expenseAdvices = [],
    discountRecommendations = [],
    recommendations = [],
  } = data;

  // -- Sales forecast chart ---------------------------------------------------
  const visibleForecast = salesForecast.slice(0, horizon);
  const salesChartData = {
    labels: visibleForecast.map(p => p.month || p.period),
    datasets: [{
      label: 'Predicted Revenue (RWF)',
      data: visibleForecast.map(p => p.predicted),
      borderColor: '#3B82F6',
      backgroundColor: 'rgba(59,130,246,0.15)',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointHoverRadius: 8,
    }, {
      label: 'Confidence Lower',
      data: visibleForecast.map(p => Math.round(p.predicted * (1 - (1 - (p.confidence || 75) / 100)))),
      borderColor: 'transparent',
      backgroundColor: 'rgba(59,130,246,0.05)',
      fill: '-1',
      tension: 0.4,
      pointRadius: 0,
    }],
  };

  // -- P&L forecast chart ----------------------------------------------------
  const visiblePL = plForecast.slice(0, horizon);
  const plChartData = {
    labels: visiblePL.map(p => p.month || p.period),
    datasets: [
      { label: 'Revenue',  data: visiblePL.map(p => p.revenue),  backgroundColor: '#3B82F6', borderRadius: 4 },
      { label: 'Expenses', data: visiblePL.map(p => p.expenses), backgroundColor: '#EF4444', borderRadius: 4 },
      { label: 'Profit',   data: visiblePL.map(p => p.profit),   backgroundColor: '#10B981', borderRadius: 4 },
    ],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top' }, tooltip: { mode: 'index', intersect: false } },
    scales: { y: { ticks: { callback: v => `${Math.round(v / 1000)}k` } } },
  };

  const health = healthScore || {};
  const breakdown = health.breakdown || {};
  const healthColor = health.score >= 80 ? '#10B981' : health.score >= 65 ? '#3B82F6' : health.score >= 50 ? '#F59E0B' : '#EF4444';

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Brain className="h-6 w-6 text-blue-500" />
            ML Business Analysis
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Predictions powered by linear regression + exponential smoothing on your real DB data
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Forecast horizon:</span>
            {[1, 3, 6].map(n => (
              <button key={n} onClick={() => setHorizon(n)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${horizon === n ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                {n}mo
              </button>
            ))}
          </div>
          <Button onClick={load} variant="outline" disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Re-run Analysis
          </Button>
        </div>
      </div>

      {/* Business Health Score */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              Business Health Score
            </CardTitle>
            <span className={`text-4xl font-black ${GRADE_COLOR[health.grade] || 'text-gray-500'}`}>
              Grade {health.grade || 'N/A'}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6 items-center justify-around">
            <ScoreRing score={health.score || 0} label="Overall Score" color={healthColor} />
            {breakdown.profitability && (
              <ScoreRing score={breakdown.profitability.score} label={`Profitability (35%)\n${breakdown.profitability.detail}`} color="#10B981" />
            )}
            {breakdown.growth && (
              <ScoreRing score={breakdown.growth.score} label={`Growth (30%)\n${breakdown.growth.detail}`} color="#3B82F6" />
            )}
            {breakdown.stability && (
              <ScoreRing score={breakdown.stability.score} label={`Stability (20%)\n${breakdown.stability.detail}`} color="#F59E0B" />
            )}
            {breakdown.efficiency && (
              <ScoreRing score={breakdown.efficiency.score} label={`Efficiency (15%)\n${breakdown.efficiency.detail}`} color="#8B5CF6" />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Forecast chart tabs */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              {activeTab === 'sales' ? `Sales Revenue Forecast (next ${horizon} months)` : `Profit & Loss Forecast (next ${horizon} months)`}
            </CardTitle>
            <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-sm">
              {[['sales','Revenue'], ['pl','P&L']].map(([key, label]) => (
                <button key={key} onClick={() => setActiveTab(key)}
                  className={`px-4 py-2 ${activeTab === key ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            {activeTab === 'sales'
              ? <Line  options={chartOptions} data={salesChartData} />
              : <Bar   options={chartOptions} data={plChartData} />}
          </div>

          {/* Forecast table */}
          {activeTab === 'sales' && visibleForecast.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 tracking-wide">
                    <th className="pb-2 text-left">Period</th>
                    <th className="pb-2 text-right">Predicted Revenue</th>
                    <th className="pb-2 text-right">Confidence</th>
                    <th className="pb-2 text-center">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {visibleForecast.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-2 text-gray-700 dark:text-gray-300">{p.month || p.period}</td>
                      <td className="py-2 text-right font-semibold text-blue-600 dark:text-blue-400">{fmt(p.predicted)}</td>
                      <td className="py-2 text-right">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${p.confidence >= 75 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {p.confidence}%
                        </span>
                      </td>
                      <td className="py-2 text-center">
                        {p.trend === 'up'
                          ? <TrendingUp className="h-4 w-4 text-green-500 mx-auto" />
                          : p.trend === 'down'
                          ? <TrendingDown className="h-4 w-4 text-red-500 mx-auto" />
                          : <Activity className="h-4 w-4 text-gray-400 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'pl' && visiblePL.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 tracking-wide">
                    <th className="pb-2 text-left">Period</th>
                    <th className="pb-2 text-right">Revenue</th>
                    <th className="pb-2 text-right">Expenses</th>
                    <th className="pb-2 text-right">Profit</th>
                    <th className="pb-2 text-right">Margin</th>
                    <th className="pb-2 text-center">Outlook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {visiblePL.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-2 text-gray-700 dark:text-gray-300">{p.month || p.period}</td>
                      <td className="py-2 text-right text-blue-600 dark:text-blue-400">{fmt(p.revenue)}</td>
                      <td className="py-2 text-right text-red-600 dark:text-red-400">{fmt(p.expenses)}</td>
                      <td className={`py-2 text-right font-semibold ${p.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{fmt(p.profit)}</td>
                      <td className="py-2 text-right text-gray-600 dark:text-gray-400">{p.margin}%</td>
                      <td className="py-2 text-center">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${p.trend === 'improving' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {p.trend}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      {recommendations?.length > 0 && (
        <Section title="AI Decision Recommendations" icon={<Lightbulb className="h-5 w-5 text-yellow-500" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendations.map((rec, i) => (
              <div key={i} className={`flex gap-3 p-4 rounded-xl border-l-4 ${ADVICE_COLOR[rec.priority] || ADVICE_COLOR.warning}`}>
                {ADVICE_ICON[rec.priority] || ADVICE_ICON.warning}
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{rec.title || rec.message}</p>
                  {rec.action && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{rec.action}</p>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Expense Advice */}
      {expenseAdvices?.length > 0 && (
        <Section title="Expense Intelligence" icon={<DollarSign className="h-5 w-5 text-red-500" />}>
          <div className="space-y-3">
            {expenseAdvices.map((a, i) => (
              <div key={i} className={`flex gap-3 p-4 rounded-xl border-l-4 ${ADVICE_COLOR[a.type] || ADVICE_COLOR.warning}`}>
                {ADVICE_ICON[a.type] || ADVICE_ICON.warning}
                <p className="text-sm text-gray-700 dark:text-gray-300">{a.message}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Inventory Advice */}
      {inventoryAdvices?.length > 0 && (
        <Section title="Inventory Intelligence" icon={<Package className="h-5 w-5 text-purple-500" />}>
          <div className="space-y-3">
            {inventoryAdvices.map((item, i) => (
              <div key={i} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <div className="flex items-start gap-3">
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLOR[item.priority] || ''}`}>
                    {item.priority}
                  </span>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.message}</p>
                  </div>
                </div>
                {item.daysRemaining !== Infinity && (
                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-gray-700 dark:text-gray-300">{item.daysRemaining}</p>
                    <p className="text-xs text-gray-400">days left</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Discount Recommendations */}
      {discountRecommendations?.length > 0 && (
        <Section title="Strategic Discount Recommendations" icon={<Target className="h-5 w-5 text-indigo-500" />} defaultOpen={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 tracking-wide">
                  <th className="pb-2 text-left">Product</th>
                  <th className="pb-2 text-right">Current Price</th>
                  <th className="pb-2 text-right">Discount</th>
                  <th className="pb-2 text-right">Discounted Price</th>
                  <th className="pb-2 text-left">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {discountRecommendations.map((rec, i) => (
                  <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 font-medium text-gray-800 dark:text-white">{rec.name}</td>
                    <td className="py-3 text-right text-gray-600 dark:text-gray-400">{fmt(rec.currentPrice)}</td>
                    <td className="py-3 text-right">
                      <span className="inline-block px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-semibold">
                        -{rec.discountPct}%
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold text-indigo-600 dark:text-indigo-400">{fmt(rec.discountedPrice)}</td>
                    <td className="py-3 text-gray-500 dark:text-gray-400 max-w-xs">
                      <span className="flex items-center gap-1">
                        <Zap className="h-3 w-3 text-amber-500 shrink-0" />
                        {rec.reason}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {/* Empty state if everything is empty */}
      {!recommendations?.length && !expenseAdvices?.length && !inventoryAdvices?.length && !discountRecommendations?.length && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <Brain className="h-10 w-10 text-gray-300 dark:text-gray-600" />
            <p className="text-gray-500 dark:text-gray-400">Not enough historical data yet for detailed recommendations.</p>
            <p className="text-sm text-gray-400">Add sales, expenses, and products to generate insights.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
