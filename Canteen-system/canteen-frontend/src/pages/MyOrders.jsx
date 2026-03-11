import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending:   'bg-yellow-100 text-yellow-700',
  preparing: 'bg-blue-100 text-blue-700',
  ready:     'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-500',
  cancelled: 'bg-red-100 text-red-600',
};
const STATUS_ICONS = { pending: '⏳', preparing: '👨‍🍳', ready: '🔔', completed: '✅', cancelled: '✗' };

const STEPS = ['pending', 'preparing', 'ready', 'completed'];

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 20000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/my-orders');
      setOrders(data.data || data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="p-6 text-center text-gray-400">Loading your orders...</div>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📋 My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16 text-gray-300">
          <div className="text-6xl mb-3">🍽️</div>
          <p className="text-lg">No orders yet</p>
          <p className="text-sm">Browse the menu to place your first order!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-50 flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">{order.order_number}</p>
                  <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status]}`}>
                  {STATUS_ICONS[order.status]} {order.status}
                </span>
              </div>

              {/* Progress bar */}
              {!['cancelled'].includes(order.status) && (
                <div className="px-4 pt-3 pb-1">
                  <div className="flex items-center gap-1">
                    {STEPS.map((step, i) => {
                      const current = STEPS.indexOf(order.status);
                      const done = i <= current;
                      return (
                        <div key={step} className="flex items-center flex-1">
                          <div className={`w-full h-1.5 rounded-full transition-colors ${done ? 'bg-amber-500' : 'bg-gray-100'}`} />
                          {i < STEPS.length - 1 && <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 ${done ? 'border-amber-500 bg-amber-500' : 'border-gray-200 bg-white'}`} />}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    {STEPS.map(s => <span key={s} className="capitalize">{s}</span>)}
                  </div>
                </div>
              )}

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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
