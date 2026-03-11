import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import api from '../../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#8B5CF6', '#10B981'];

function StatCard({ label, value, sub, emoji, color }) {
  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <span className="text-3xl">{emoji}</span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [summary, setSummary]     = useState(null);
  const [sales, setSales]         = useState([]);
  const [trends, setTrends]       = useState([]);
  const [categories, setCategories] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [period, setPeriod]       = useState('daily');

  useEffect(() => {
    fetchAll();
  }, [period]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sumRes, salesRes, trendsRes, catRes, bsRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get(`/reports/sales?period=${period}`),
        api.get('/reports/order-trends'),
        api.get('/reports/category-breakdown'),
        api.get('/reports/best-sellers?limit=5'),
      ]);
      setSummary(sumRes.data);
      setSales(salesRes.data);
      setTrends(trendsRes.data);
      setCategories(catRes.data);
      setBestSellers(bsRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin text-4xl">⏳</div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <span className="text-sm text-gray-400">{new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Today's Revenue" value={`₱${summary.revenue.today.toLocaleString()}`} emoji="💰" />
          <StatCard label="Monthly Revenue" value={`₱${summary.revenue.monthly.toLocaleString()}`} emoji="📅" />
          <StatCard label="Today's Orders" value={summary.orders.today} sub={`${summary.orders.pending} pending`} emoji="🛒" />
          <StatCard label="Avg Order Value" value={`₱${summary.avg_order_value}`} emoji="📊" />
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-700">Sales Revenue</h2>
            <div className="flex gap-2">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-xs rounded-lg capitalize transition-colors ${period === p ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => `₱${Number(v).toLocaleString()}`} />
              <Bar dataKey="revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Sales by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categories} dataKey="revenue" nameKey="category" cx="50%" cy="50%" outerRadius={75} label={({ category }) => category}>
                {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => `₱${Number(v).toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Trend Line */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">Order Volume (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="total_orders" stroke="#F59E0B" strokeWidth={2} dot={false} name="Total" />
              <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} dot={false} name="Completed" />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Best Sellers */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-700 mb-4">🏆 Top Sellers</h2>
          <div className="space-y-3">
            {bestSellers.map((item, i) => (
              <div key={item.menu_item_id} className="flex items-center gap-3">
                <span className="w-6 text-sm font-bold text-gray-400">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{item.menu_item?.name}</p>
                  <p className="text-xs text-gray-400">{item.total_quantity} sold</p>
                </div>
                <span className="text-sm font-semibold text-amber-600">₱{Number(item.total_revenue).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
