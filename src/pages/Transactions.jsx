import { useEffect, useMemo, useState } from 'react';
import { Search, Filter, RefreshCw, ListOrdered } from 'lucide-react';
import { salesApi, expensesApi } from '../services/api';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import toast from 'react-hot-toast';

const MONEY = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const DATE_FMT = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const formatAmount = (value) => `RWF ${MONEY.format(Number(value) || 0)}`;

const toDisplayDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return DATE_FMT.format(d);
};

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    loadTransactions();
  }, []);

  async function loadTransactions() {
    setLoading(true);
    try {
      const [salesRes, expensesRes] = await Promise.all([
        salesApi.list({ limit: 200, offset: 0 }),
        expensesApi.list(),
      ]);

      const salesRows = (salesRes?.sales || []).map((sale) => ({
        id: `sale-${sale.id}`,
        type: 'sale',
        date: sale.sale_date,
        description: sale.notes ? `Sale #${sale.id} - ${sale.notes}` : `Sale #${sale.id}`,
        party: sale.customer_name || sale.customer_phone || '-',
        paymentMethod: sale.payment_method || '-',
        amount: Number(sale.total_amount) || 0,
        recordedBy: sale.recorded_by_name || '-',
      }));

      const expenseRows = (expensesRes?.expenses || []).map((expense) => ({
        id: `expense-${expense.id}`,
        type: 'expense',
        date: expense.expense_date,
        description: expense.description || expense.category || `Expense #${expense.id}`,
        party: expense.category || '-',
        paymentMethod: expense.payment_method || '-',
        amount: Number(expense.amount) || 0,
        recordedBy: expense.recorded_by_name || '-',
      }));

      const merged = [...salesRows, ...expenseRows].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setTransactions(merged);
    } catch (err) {
      toast.error(err.message || 'Failed to load transactions from database.');
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return transactions.filter((tx) => {
      const matchesFilter = filterType === 'all' || tx.type === filterType;
      if (!matchesFilter) return false;
      if (!q) return true;

      const haystack = [tx.description, tx.party, tx.recordedBy, tx.paymentMethod]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [transactions, searchQuery, filterType]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <ListOrdered className="h-6 w-6 text-blue-600" />
          Transactions (Database)
        </h1>
        <Button variant="outline" onClick={loadTransactions} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search description, party, recorder..."
            className="input pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            className="select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="sale">Sales</option>
            <option value="expense">Expenses</option>
          </select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Transaction History ({filteredTransactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-10 text-center text-gray-500 dark:text-gray-400">Loading transactions from database...</div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-10 text-center text-gray-500 dark:text-gray-400">No transactions found in database.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Party/Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Payment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Recorded By</th>
                    <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900 dark:text-white">{toDisplayDate(tx.date)}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm">
                        <span
                          className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                            tx.type === 'sale'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                          }`}
                        >
                          {tx.type === 'sale' ? 'Sale' : 'Expense'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{tx.description}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{tx.party}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{tx.paymentMethod}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{tx.recordedBy}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-right text-gray-900 dark:text-white">{formatAmount(tx.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
