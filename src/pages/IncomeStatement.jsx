import { useState, useEffect } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { reportsApi } from '../services/api';
import toast from 'react-hot-toast';

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(Number(v) || 0);

function Row({ label, value, color, bold, indent }) {
  return (
    <div className={`flex justify-between items-center py-1 ${indent ? 'pl-6' : ''}`}>
      <span className={`text-sm text-gray-600 dark:text-gray-400 ${bold ? 'font-semibold text-gray-800 dark:text-gray-200' : ''}`}>{label}</span>
      <span className={`text-sm font-medium ${color || 'text-gray-900 dark:text-white'} ${bold ? 'font-bold' : ''}`}>{value}</span>
    </div>
  );
}

export default function IncomeStatement() {
  const thisYear = new Date().getFullYear();
  const [year,  setYear]  = useState(thisYear);
  const [month, setMonth] = useState('');
  const [data,  setData]  = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await reportsApi.incomeStatement(year, month || undefined);
      if (res?.ok) setData(res);
      else toast.error(res?.message || 'Failed to load income statement.');
    } catch (err) {
      toast.error(err.message || 'Failed to load income statement.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [year, month]);

  const revenue      = Number(data?.revenue || 0);
  const netRevenue   = Number(data?.netRevenue ?? (revenue - Number(data?.discounts || 0)));
  const discounts    = Number(data?.discounts || 0);
  const cogs         = Number(data?.cogs || 0);
  const grossProfit  = Number(data?.grossProfit || 0);
  const operatingExp = Number(data?.operatingExpenses || 0);
  const totalExp     = Number(data?.totalExpenses || 0);
  const netProfit    = Number(data?.netProfit || 0);
  const totalProducts = Number(data?.totalProducts || 0);
  const margin       = netRevenue > 0 ? Math.round((netProfit / netRevenue) * 100) : 0;
  const expenses     = data?.expenses || [];

  const periodLabel = month
    ? `${new Date(year, Number(month) - 1).toLocaleString('default', { month: 'long' })} ${year}`
    : `Full Year ${year}`;

  return (
    <div className="space-y-6 animate-fade-in">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Income Statement</h1>
        <div className="flex gap-2 flex-wrap">
          <select className="select" value={year} onChange={e => setYear(Number(e.target.value))}>
            {[thisYear, thisYear - 1, thisYear - 2].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <select className="select" value={month} onChange={e => setMonth(e.target.value)}>
            <option value="">Full Year</option>
            {['January','February','March','April','May','June',
              'July','August','September','October','November','December'].map((m, i) => (
              <option key={i+1} value={i+1}>{m}</option>
            ))}
          </select>
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Revenue (Net)</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{fmt(netRevenue)}</p>
          <p className="text-xs text-gray-400 mt-1">Net of discounts</p>
        </div>
        <div className="p-5 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{fmt(totalExp)}</p>
        </div>
        <div className="p-5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{totalProducts}</p>
        </div>
        <div className={`p-5 rounded-xl ${netProfit >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
          <p className="text-sm text-gray-500">Net Profit</p>
          <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400'}`}>
            {fmt(netProfit)}
          </p>
          <p className="text-xs text-gray-500 mt-1">{margin}% margin</p>
        </div>
      </div>

      {/* Detailed statement */}
      <Card>
        <CardHeader>
          <CardTitle>Income Statement � {periodLabel}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
          ) : (
            <div className="space-y-1 divide-y divide-gray-100 dark:divide-gray-800">
              <div className="pb-3">
                <p className="text-xs font-semibold uppercase text-gray-400 mb-2 tracking-wide">Revenue</p>
                <Row label="Gross Revenue" value={fmt(revenue)} color="text-blue-600 dark:text-blue-400" />
                <Row label="Discounts" value={`(${fmt(discounts)})`} color="text-gray-500" indent />
                <Row label="Net Revenue" value={fmt(netRevenue)} color="text-blue-700 dark:text-blue-300" bold />
              </div>

              <div className="py-3">
                <p className="text-xs font-semibold uppercase text-gray-400 mb-2 tracking-wide">Gross Profit</p>
                <Row label="Cost of Goods Sold (buy cost)" value={`(${fmt(cogs)})`} color="text-red-500" indent />
                <Row label="Gross Profit after discounts and COGS" value={fmt(grossProfit)} color="text-green-600 dark:text-green-400" bold />
              </div>

              <div className="py-3">
                <p className="text-xs font-semibold uppercase text-gray-400 mb-2 tracking-wide">Operating Expenses</p>
                {expenses.length === 0 ? (
                  <p className="text-sm text-gray-400 pl-2">No expenses recorded for this period.</p>
                ) : expenses.map(ex => (
                  <Row key={ex.category} label={ex.category}
                    value={`(${fmt(ex.total)})`} color="text-red-500" indent />
                ))}
                <Row label="Operating Expenses Total" value={`(${fmt(operatingExp)})`} color="text-red-600 dark:text-red-400" bold />
                <Row label="All Expenses (Operating + COGS)" value={`(${fmt(totalExp)})`} color="text-red-700 dark:text-red-300" bold />
              </div>

              <div className="pt-3">
                <Row label="NET PROFIT / LOSS"
                  value={fmt(netProfit)}
                  color={netProfit >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}
                  bold />
                <Row label="Profit Margin" value={`${margin}%`} color="text-gray-500" />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
