import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, RefreshCw } from 'lucide-react';
import Button from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { expensesApi } from '../services/api';
import toast from 'react-hot-toast';

const FMT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 });
const fmt = v => FMT.format(Number(v) || 0);

const CATEGORIES = ['Rent','Utilities','Marketing','Supplies','Transportation','Insurance','Salaries','Other'];
const PAYMENT_METHODS = ['Cash','Credit Card','Bank Transfer','Mobile Money','Check'];

const EMPTY_FORM = { category: '', description: '', amount: '', paymentMethod: 'Cash', expenseDate: new Date().toISOString().slice(0, 10) };

export default function Expenses() {
  const [expenses,    setExpenses]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm,    setShowForm]    = useState(false);
  const [editing,     setEditing]     = useState(null); // expense object being edited
  const [formData,    setFormData]    = useState(EMPTY_FORM);
  const [saving,      setSaving]      = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await expensesApi.list();
      if (res?.ok) setExpenses(res.expenses || []);
      else toast.error(res?.message || 'Failed to load expenses.');
    } catch (err) {
      toast.error(err.message || 'Failed to load expenses.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openAdd() {
    setEditing(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(exp) {
    setEditing(exp);
    setFormData({
      category:      exp.category || '',
      description:   exp.description || '',
      amount:        String(exp.amount || ''),
      paymentMethod: exp.payment_method || 'Cash',
      expenseDate:   exp.expense_date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    });
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.category || !formData.amount) return toast.error('Category and amount are required.');
    setSaving(true);
    try {
      if (editing) {
        const res = await expensesApi.update(editing.id, {
          category:      formData.category,
          description:   formData.description,
          amount:        Number(formData.amount),
          paymentMethod: formData.paymentMethod,
          expenseDate:   formData.expenseDate,
        });
        if (res?.ok) {
          setExpenses(prev => prev.map(e => e.id === editing.id ? res.expense : e));
          toast.success('Expense updated.');
        } else {
          toast.error(res?.message || 'Failed to update.');
        }
      } else {
        const fd = new FormData();
        fd.append('category',      formData.category);
        fd.append('description',   formData.description);
        fd.append('amount',        formData.amount);
        fd.append('paymentMethod', formData.paymentMethod);
        fd.append('expenseDate',   formData.expenseDate);
        const res = await expensesApi.create(fd);
        if (res?.ok) {
          setExpenses(prev => [res.expense, ...prev]);
          toast.success('Expense added.');
        } else {
          toast.error(res?.message || 'Failed to add.');
        }
      }
      setShowForm(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save expense.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this expense?')) return;
    try {
      const res = await expensesApi.delete(id);
      if (res?.ok) {
        setExpenses(prev => prev.filter(e => e.id !== id));
        toast.success('Expense deleted.');
      } else {
        toast.error(res?.message || 'Failed to delete.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete.');
    }
  }

  const filtered = expenses.filter(e =>
    (e.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalFiltered = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalAll      = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Expenses</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={openAdd} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Total All Expenses</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{fmt(totalAll)}</p>
          <p className="text-xs text-gray-400 mt-1">{expenses.length} records</p>
        </div>
        <div className="p-5 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <p className="text-sm text-gray-500">Filtered Total</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{fmt(totalFiltered)}</p>
          <p className="text-xs text-gray-400 mt-1">{filtered.length} records shown</p>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editing ? 'Edit Expense' : 'Add Expense'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                <select className="select w-full" value={formData.category}
                  onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount (RWF) *</label>
                <input type="number" min="0" step="1" className="input w-full" value={formData.amount}
                  onChange={e => setFormData(p => ({ ...p, amount: e.target.value }))} placeholder="0" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <input type="text" className="input w-full" value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} placeholder="Optional details" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method</label>
                <select className="select w-full" value={formData.paymentMethod}
                  onChange={e => setFormData(p => ({ ...p, paymentMethod: e.target.value }))}>
                  {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                <input type="date" className="input w-full" value={formData.expenseDate}
                  onChange={e => setFormData(p => ({ ...p, expenseDate: e.target.value }))} />
              </div>
              <div className="sm:col-span-2 flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                  {saving ? 'Saving...' : editing ? 'Update' : 'Add Expense'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle>All Expenses</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="text" className="input pl-9 w-64" placeholder="Search expenses..."
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-400">No expenses found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-xs uppercase text-gray-500 tracking-wide">
                    <th className="pb-3 pr-4">Date</th>
                    <th className="pb-3 pr-4">Category</th>
                    <th className="pb-3 pr-4">Description</th>
                    <th className="pb-3 pr-4">Payment</th>
                    <th className="pb-3 pr-4 text-right">Amount</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map(exp => (
                    <tr key={exp.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {exp.expense_date?.slice(0, 10)}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-block px-2 py-0.5 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full">
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-700 dark:text-gray-300">
                        {exp.description || <span className="text-gray-400 italic">—</span>}
                      </td>
                      <td className="py-3 pr-4 text-gray-500 dark:text-gray-400">{exp.payment_method}</td>
                      <td className="py-3 pr-4 text-right font-semibold text-red-600 dark:text-red-400">
                        {fmt(exp.amount)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openEdit(exp)}
                            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(exp.id)}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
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
