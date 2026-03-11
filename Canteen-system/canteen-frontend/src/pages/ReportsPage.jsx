import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';
import api from '../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#F59E0B', '#EF4444', '#3B82F6', '#EC4899', '#8B5CF6', '#10B981'];

export default function ReportsPage() {
  const [period, setPeriod]         = useState('daily');
  const [startDate, setStartDate]   = useState(() => new Date(Date.now() - 30 * 864e5).toISOString().split('T')[0]);
  const [endDate, setEndDate]       = useState(() => new Date().toISOString().split('T')[0]);
  const [sales, setSales]           = useState([]);
  const [trends, setTrends]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading]       = useState(false);

  useEffect(() => { fetchReports(); }, [period, startDate, endDate]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const qs = `start=${startDate}&end=${endDate}`;
      const [s, t, c, b] = await Promise.all([
        api.get(`/reports/sales?period=${period}&${qs}`),
        api.get(`/reports/order-trends?${qs}`),
        api.get(`/reports/category-breakdown?${qs}`),
        api.get(`/reports/best-sellers?${qs}&limit=10`),
      ]);
      setSales(s.data);
      setTrends(t.data);
      setCategories(c.data);
      setBestSellers(b.data);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  const exportCSV = () => {
    const rows = [['Date', 'Revenue', 'Orders'], ...sales.map(s => [s.label, s.revenue, s.order_count])];
    const csv  = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `sales-report-${startDate}-${endDate}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Sales Reports</h1>
        <button onClick={exportCSV} className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-medium transition-colors">
          📥 Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex gap-2">
          {['daily', 'weekly', 'monthly'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${period === p ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {p}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <label>From</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
            className="border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-amber-400" />
          <label>To</label>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
            className="border rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-amber-400" />
        </div>
      </div>

      {loading && <div className="text-center py-8 text-gray-400">Loading charts...</div>}

      {!loading && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Bar */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">Revenue ({period})</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={v => `₱${Number(v).toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Category Pie */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">By Category</h2>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={categories} dataKey="revenue" nameKey="category" outerRadius={90} label={({ category }) => category}>
                    {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => `₱${Number(v).toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order Trends */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">Order Trend</h2>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total_orders" stroke="#F59E0B" strokeWidth={2} dot={false} name="Total Orders" />
                  <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} dot={false} name="Completed" />
                  <Line type="monotone" dataKey="cancelled" stroke="#EF4444" strokeWidth={2} dot={false} name="Cancelled" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Best Sellers */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-semibold text-gray-700 mb-4">🏆 Top 10 Items</h2>
              <div className="space-y-2">
                {bestSellers.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400 w-5 text-right">#{i+1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-gray-700 font-medium">{item.menu_item?.name}</p>
                      <p className="text-xs text-gray-400">{item.total_quantity} sold</p>
                    </div>
                    <span className="text-amber-600 font-semibold">₱{Number(item.total_revenue).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
