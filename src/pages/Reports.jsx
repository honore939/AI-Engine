import { useState, useEffect } from 'react';
import { Download, FileText, TrendingUp, Send, RefreshCw } from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { reportsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(v || 0);

export default function Reports() {
  const { user = {} } = useAuth();
  const isAdmin = user.role === 'admin' || user.role === 'manager';

  const [reportType, setReportType]   = useState('sales');
  const [dateRange, setDateRange]     = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().slice(0, 10),
    endDate:   new Date().toISOString().slice(0, 10),
  });

  const [dashboard, setDashboard]       = useState(null);
  const [statement, setStatement]       = useState(null);
  const [aiData, setAiData]             = useState(null);
  const [loadingData, setLoadingData]   = useState(true);
  const [generating, setGenerating]     = useState(false);

  // Fetch real data on mount
  useEffect(() => {
    async function load() {
      setLoadingData(true);
      try {
        const [dash, stmt, ai] = await Promise.allSettled([
          reportsApi.dashboard(),
          reportsApi.incomeStatement(new Date().getFullYear()),
          isAdmin ? reportsApi.aiAnalysis() : Promise.resolve(null),
        ]);
        if (dash.status === 'fulfilled' && dash.value?.ok) setDashboard(dash.value.data);
        if (stmt.status === 'fulfilled' && stmt.value?.ok) setStatement(stmt.value);
        if (ai.status   === 'fulfilled' && ai.value?.ok)   setAiData(ai.value);
      } catch { /* silently handled per-call above */ }
      finally { setLoadingData(false); }
    }
    load();
  }, []);

  // Build chart data from real API data
  const salesChartData = aiData?.salesForecast ? {
    labels: aiData.salesForecast.map(p => p.period),
    datasets: [{
      label: 'Revenue (RWF)',
      data: aiData.salesForecast.map(p => p.predicted),
      backgroundColor: 'rgba(59,130,246,0.7)',
    }],
  } : {
    labels: ['Jan','Feb','Mar','Apr','May','Jun'],
    datasets: [{ label: 'Revenue', data: [0,0,0,0,0,0], backgroundColor: 'rgba(59,130,246,0.7)' }],
  };

  const expenseChartData = statement?.expenses?.length ? {
    labels: statement.expenses.map(e => e.category),
    datasets: [{
      data: statement.expenses.map(e => Number(e.total)),
      backgroundColor: ['#EF4444','#F59E0B','#10B981','#8B5CF6','#F97316','#06B6D4','#EC4899'],
    }],
  } : {
    labels: ['No data'],
    datasets: [{ data: [1], backgroundColor: ['#E5E7EB'] }],
  };

  const profitChartData = aiData?.plForecast ? {
    labels: aiData.plForecast.map(p => p.period),
    datasets: [{
      label: 'Projected Profit (RWF)',
      data: aiData.plForecast.map(p => p.profit),
      borderColor: '#10B981',
      backgroundColor: 'rgba(16,185,129,0.1)',
      fill: true,
    }],
  } : {
    labels: ['Jan','Feb','Mar','Apr','May','Jun'],
    datasets: [{ label: 'Profit', data: [0,0,0,0,0,0], borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.1)', fill: true }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' } },
  };

  const currentChart = () => {
    if (reportType === 'sales')    return <Bar    options={chartOptions} data={salesChartData} />;
    if (reportType === 'expenses') return <Doughnut options={chartOptions} data={expenseChartData} />;
    if (reportType === 'profit')   return <Line   options={chartOptions} data={profitChartData} />;
    return <Bar options={chartOptions} data={salesChartData} />;
  };

  async function handleGenerateAndSend() {
    if (!isAdmin) return toast.error('Only admins can send WhatsApp reports.');
    setGenerating(true);
    try {
      const res = await reportsApi.sendWhatsApp();
      if (res?.ok) {
        toast.success('Report generated and sent via WhatsApp!');
      } else {
        toast.error(res?.message || 'Failed to send report.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to generate report.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleRefresh() {
    setLoadingData(true);
    try {
      const [dash, stmt] = await Promise.all([
        reportsApi.dashboard(),
        reportsApi.incomeStatement(new Date().getFullYear()),
      ]);
      if (dash?.ok) setDashboard(dash.data);
      if (stmt?.ok) setStatement(stmt);
      toast.success('Data refreshed!');
    } catch (err) {
      toast.error('Failed to refresh data.');
    } finally {
      setLoadingData(false);
    }
  }

  const revenue   = Number(statement?.netRevenue ?? statement?.revenue ?? dashboard?.monthRevenue ?? 0);
  const expenses  = Number(statement?.totalExpenses || dashboard?.monthExpenses || 0);
  const profit    = Number(statement?.netProfit    || dashboard?.profit || 0);
  const totalProducts = Number(statement?.totalProducts || dashboard?.productCount || 0);
  const margin    = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Reports</h1>
        <div className="flex gap-2">
          <Button onClick={handleRefresh} variant="outline" disabled={loadingData}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {isAdmin && (
            <Button onClick={handleGenerateAndSend} disabled={generating} className="bg-green-600 hover:bg-green-700 text-white">
              <Send className="h-4 w-4 mr-2" />
              {generating ? 'Sending...' : 'Generate & Send WhatsApp'}
            </Button>
          )}
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics from real DB */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between p-5 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue (Net YTD)</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{fmt(revenue)}</p>
            <p className="text-xs text-gray-400">Net of discounts</p>
          </div>
          <TrendingUp className="h-9 w-9 text-blue-400" />
        </div>
        <div className="flex items-center justify-between p-5 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Expenses (YTD)</p>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">{fmt(expenses)}</p>
          </div>
          <TrendingUp className="h-9 w-9 text-red-400" />
        </div>
        <div className="flex items-center justify-between p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Products</p>
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{totalProducts}</p>
          </div>
          <FileText className="h-9 w-9 text-indigo-400" />
        </div>
        <div className={`flex items-center justify-between p-5 rounded-xl ${profit >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Net Profit � Margin</p>
            <p className={`text-2xl font-bold ${profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {fmt(profit)}
            </p>
            <p className="text-xs text-gray-500">{margin}% margin</p>
          </div>
          <TrendingUp className={`h-9 w-9 ${profit >= 0 ? 'text-green-400' : 'text-amber-400'}`} />
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Report Type</label>
              <select className="select" value={reportType} onChange={e => setReportType(e.target.value)}>
                <option value="sales">Sales Performance</option>
                <option value="expenses">Expense Breakdown</option>
                <option value="profit">Profit Trend</option>
              </select>
            </div>
            <div className="flex gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                <input type="date" className="input" value={dateRange.startDate}
                  onChange={e => setDateRange(p => ({ ...p, startDate: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                <input type="date" className="input" value={dateRange.endDate}
                  onChange={e => setDateRange(p => ({ ...p, endDate: e.target.value }))} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart + income statement */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {reportType === 'sales' && 'Sales Performance'}
              {reportType === 'expenses' && 'Expense Breakdown'}
              {reportType === 'profit' && 'Profit Trend'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">{currentChart()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Income Statement (This Year)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingData ? (
              <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
            ) : (
              <div className="space-y-3">
                <Row label="Gross Revenue"    value={fmt(statement?.revenue || 0)} color="text-blue-600" />
                <Row label="Discounts"        value={`- ${fmt(statement?.discounts || 0)}`} color="text-gray-500" />
                <Row label="COGS (buy cost of sold products)" value={`- ${fmt(statement?.cogs || 0)}`} color="text-red-500" />
                <Row label="Gross Profit"     value={fmt(statement?.grossProfit || 0)} color="text-green-600" />
                <hr className="border-gray-200 dark:border-gray-700" />
                {statement?.expenses?.map(ex => (
                  <Row key={ex.category} label={ex.category} value={`- ${fmt(ex.total)}`} color="text-red-500" small />
                ))}
                <Row label="Operating Expenses" value={`- ${fmt(statement?.operatingExpenses || 0)}`} color="text-red-600" />
                <hr className="border-gray-200 dark:border-gray-700" />
                <Row label="Net Profit" value={fmt(statement?.netProfit || 0)}
                  color={statement?.netProfit >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700'}
                  bold />
                <Row label="Margin" value={`${statement?.margin ?? 0}%`} color="text-gray-600" />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick report templates */}
      <Card>
        <CardHeader><CardTitle>Quick Reports</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: 'Monthly Summary',       desc: 'Revenue, expenses & profit for this month',  type: 'sales' },
              { name: 'Expense Analysis',       desc: 'Detailed breakdown of all expense categories', type: 'expenses' },
              { name: 'Profit & Loss',          desc: 'Full income statement for this year',          type: 'profit' },
            ].map(t => (
              <div key={t.name} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <div className="flex items-start gap-3 mb-3">
                  <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{t.name}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t.desc}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="flex-1"
                    onClick={() => setReportType(t.type)}>
                    View Chart
                  </Button>
                  {isAdmin && (
                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      onClick={handleGenerateAndSend} disabled={generating}>
                      <Send className="h-3 w-3 mr-1" />
                      WhatsApp
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, color = 'text-gray-900 dark:text-white', bold, small }) {
  return (
    <div className={`flex justify-between items-center ${small ? 'pl-3' : ''}`}>
      <span className={`${small ? 'text-xs' : 'text-sm'} text-gray-600 dark:text-gray-400`}>{label}</span>
      <span className={`${small ? 'text-xs' : 'text-sm'} font-${bold ? 'bold' : 'medium'} ${color}`}>{value}</span>
    </div>
  );
}
