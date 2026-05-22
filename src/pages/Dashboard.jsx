import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, ShoppingCart, DollarSign, Package, Users, AlertTriangle, BarChart2, Zap, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import { API_BASE } from '../services/baseUrl';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const role = user?.role || user?.urwego || 'employee';
  useEffect(() => { fetchDashboard(); }, []);

  async function fetchDashboard() {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const r = await fetch(`${API_BASE}/api/reports/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (r.ok) {
        const json = await r.json();
        setData(json.data);
      }
      if (role === 'admin' || role === 'manager') {
        const r2 = await fetch(`${API_BASE}/api/reports/ai-analysis`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (r2.ok) {
          const json2 = await r2.json();
          setHealth(json2.healthScore);
        }
      }
    } catch (err) { setError('Failed to load dashboard.'); }
    finally { setLoading(false); }
  }

  const gradeColor = (grade) => {
    if (grade === 'A') return 'text-green-600';
    if (grade === 'B') return 'text-blue-600';
    if (grade === 'C') return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" /></div>;

  return <div className="space-y-6"><div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome, {user?.amazina?.split(' ')[0] || 'User'}</h1><p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{role} Dashboard — OptiFinance</p></div><button onClick={fetchDashboard} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"><RefreshCw className="h-4 w-4" /> Refresh</button></div>{error && <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">{error}</div>}<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"><StatCard title="Total Revenue" value={data?.totalRevenue ? `RWF ${data.totalRevenue.toLocaleString()}` : 'RWF 0'} description="Last 30 days" icon={<DollarSign className="h-6 w-6" />} trend={data?.revenueTrend} /><StatCard title="Total Sales" value={data?.totalSales || '0'} description="Completed" icon={<ShoppingCart className="h-6 w-6" />} trend={data?.salesTrend} /><StatCard title="Products" value={data?.productCount || '0'} description="In inventory" icon={<Package className="h-6 w-6" />} /><StatCard title="Users" value={data?.userCount || '0'} description={role === 'admin' ? 'Team members' : 'Active'} icon={<Users className="h-6 w-6" />} /></div>{health && <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow"><div className="flex items-center justify-between"><div><h3 className="text-lg font-semibold text-gray-900 dark:text-white">Business Health</h3><p className="text-sm text-gray-500 dark:text-gray-400">AI-powered analysis</p></div><div className={gradeColor(health.grade)}>{health.grade}</div></div></div>}<div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow"><h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3><div className="grid grid-cols-2 md:grid-cols-4 gap-3"><button className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"><ShoppingCart className="h-6 w-6 mx-auto mb-2 text-blue-600" /><p className="text-sm font-medium text-gray-700 dark:text-gray-300">New Sale</p></button><button className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"><Package className="h-6 w-6 mx-auto mb-2 text-green-600" /><p className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Product</p></button><button className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors"><BarChart2 className="h-6 w-6 mx-auto mb-2 text-orange-600" /><p className="text-sm font-medium text-gray-700 dark:text-gray-300">View Reports</p></button><button className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors"><Zap className="h-6 w-6 mx-auto mb-2 text-purple-600" /><p className="text-sm font-medium text-gray-700 dark:text-gray-300">AI Insights</p></button></div></div></div>;
}
