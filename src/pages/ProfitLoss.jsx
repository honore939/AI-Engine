import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, LineElement, PointElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { reportsApi } from '../services/api';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(Number(v) || 0);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'top' } },
  scales: { y: { ticks: { callback: v => `${(v / 1000).toFixed(0)}k` } } },
};

export default function ProfitLoss() {
  const [view,    setView]    = useState('monthly'); // 'monthly' | 'forecast'
  const [history, setHistory] = useState([]); // [{month, revenue, expenses}]
  const [forecast, setForecast] = useState([]); // plForecast from AI
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [aiRes, dashRes] = await Promise.allSettled([
        reportsApi.aiAnalysis(),
        reportsApi.dashboard(),
      ]);
      if (aiRes.status === 'fulfilled' && aiRes.value?.ok) {
        // Build history from plForecast (past actuals) or salesForecast
        const ai = aiRes.value;
        if (ai.plForecast?.length) setForecast(ai.plForecast);
        // salesForecast contains the monthly history we need
        if (ai.salesForecast?.length) {
          setHistory(ai.salesForecast.map(p => ({
            period: p.period,
            revenue: p.actual ?? p.predicted ?? 0,
            expenses: 0, // expenses merged below if available
          })));
        }
      }
      if (dashRes.status === 'fulfilled' && dashRes.value?.ok) {
        // Use dashboard current month as fallback
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load P&L data.');
    } finally {
      setLoading(false);
    }
  }

  // Also load income statement for this year for month breakdown
  const [stmtData, setStmtData] = useState(null);
  useEffect(() => {
    load();
    reportsApi.incomeStatement(new Date().getFullYear())
      .then(res => { if (res?.ok) setStmtData(res); })
      .catch(() => {});
  }, []);

  // Prefer forecast data (AI) for charts; fallback to income statement figures
  const chartLabels  = forecast.length ? forecast.map(p => p.period)   : ['No data'];
  const revenueData  = forecast.length ? forecast.map(p => Number(p.revenue  || 0)) : [0];
  const expenseData  = forecast.length ? forecast.map(p => Number(p.expenses || 0)) : [0];
  const profitData   = forecast.length ? forecast.map(p => Number(p.profit   || 0)) : [0];

  const barData = {
    labels: chartLabels,
    datasets: [
      { label: 'Revenue',  data: revenueData,  backgroundColor: '#3B82F6' },
      { label: 'Expenses', data: expenseData,  backgroundColor: '#EF4444' },
      { label: 'Profit',   data: profitData,   backgroundColor: '#10B981' },
    ],
  };

  const lineData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Profit',
        data: profitData,
        borderColor: '#10B981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
      },
    ],
  };

  const totalRevenue  = Number(stmtData?.netRevenue ?? stmtData?.revenue ?? 0);
  const totalExpenses = Number(stmtData?.totalExpenses || 0);
  const netProfit     = Number(stmtData?.netProfit     || 0);
  const totalProducts = Number(stmtData?.totalProducts || 0);
  const margin        = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  const lastPeriodProfit = profitData.length >= 2 ? profitData[profitData.length - 2] : 0;
  const currentProfit    = profitData[profitData.length - 1] || 0;
  const profitChange     = lastPeriodProfit !== 0
    ? Math.round(((currentProfit - lastPeriodProfit) / Math.abs(lastPeriodProfit)) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Profit & Loss</h1>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-sm">
            {['monthly', 'forecast'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 py-2 capitalize ${view === v
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                {v}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Revenue (Net YTD)</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{fmt(totalRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">Net of discounts</p>
        </div>
        <div className="p-5 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Expenses (YTD)</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{fmt(totalExpenses)}</p>
        </div>
        <div className={`p-5 rounded-xl ${netProfit >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
          <p className="text-sm text-gray-500">Net Profit (YTD)</p>
          <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {fmt(netProfit)}
          </p>
          <p className="text-xs text-gray-500 mt-1">{margin}% margin</p>
        </div>
        <div className="p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{totalProducts}</p>
        </div>
        <div className="p-5 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Period Change</p>
          <div className="flex items-center gap-2 mt-1">
            {profitChange >= 0
              ? <TrendingUp className="h-5 w-5 text-green-500" />
              : <TrendingDown className="h-5 w-5 text-red-500" />}
            <p className={`text-2xl font-bold ${profitChange >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {profitChange > 0 ? '+' : ''}{profitChange}%
            </p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>
            {view === 'monthly' ? 'Revenue vs Expenses vs Profit' : 'Profit Trend'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-72 text-gray-400">Loading...</div>
          ) : (
            <div className="h-72">
              {view === 'monthly'
                ? <Bar    options={chartOptions} data={barData} />
                : <Line   options={chartOptions} data={lineData} />}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expense breakdown from income statement */}
      {stmtData?.expenses?.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Expense Breakdown (This Year)</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stmtData.expenses.map(ex => {
                const pct = totalExpenses > 0 ? Math.round((Number(ex.total) / totalExpenses) * 100) : 0;
                return (
                  <div key={ex.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 dark:text-gray-300">{ex.category}</span>
                      <span className="font-medium text-red-600 dark:text-red-400">{fmt(ex.total)} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                      <div className="h-2 bg-red-400 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
