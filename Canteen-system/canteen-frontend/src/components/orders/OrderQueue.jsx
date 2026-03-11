import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_FLOW = ['pending', 'preparing', 'ready', 'completed'];
const STATUS_COLORS = {
  pending:   'bg-yellow-100 text-yellow-700',
  preparing: 'bg-blue-100 text-blue-700',
  ready:     'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-100 text-red-600',
};
const STATUS_ICONS = { pending: '⏳', preparing: '👨‍🍳', ready: '🔔', completed: '✅', cancelled: '✗' };

export default function OrderQueue() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders?per_page=50');
      setOrders(data.data || data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
    } catch { toast.error('Failed to update status'); }
  };

  const filtered = filter ? orders.filter(o => o.status === filter) : orders;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Order Queue</h1>
        <button onClick={fetchOrders} className="text-sm text-amber-600 hover:underline">↻ Refresh</button>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'pending', 'preparing', 'ready', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s ? `${STATUS_ICONS[s]} ${s}` : 'All Orders'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading orders...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800 text-sm">{order.order_number}</p>
                  <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                  {STATUS_ICONS[order.status]} {order.status}
                </span>
              </div>

              <div className="p-4 space-y-1">
                {order.order_items?.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.menu_item?.name} × {item.quantity}</span>
                    <span className="text-gray-500">₱{item.subtotal}</span>
                  </div>
                ))}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-amber-600">₱{order.total_amount}</span>
                </div>
              </div>

              {/* Action Buttons */}
              {!['completed', 'cancelled'].includes(order.status) && (
                <div className="p-4 pt-0 flex gap-2">
                  {STATUS_FLOW.indexOf(order.status) < STATUS_FLOW.length - 1 && (
                    <button
                      onClick={() => updateStatus(order.id, STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1])}
                      className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium rounded-xl transition-colors capitalize">
                      → {STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1]}
                    </button>
                  )}
                  <button
                    onClick={() => updateStatus(order.id, 'cancelled')}
                    className="px-4 py-2 border border-red-200 text-red-500 hover:bg-red-50 text-sm rounded-xl transition-colors">
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-300">
              <div className="text-5xl mb-2">📋</div>
              <p>No orders</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
