import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function InventoryTable() {
  const [items, setItems]       = useState([]);
  const [logs, setLogs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState(null); // { id, stock_quantity, reason }
  const [activeTab, setActiveTab] = useState('stock');
  const { user } = useAuth();

  useEffect(() => {
    fetchInventory();
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab]);

  const fetchInventory = async () => {
    try {
      const { data } = await api.get('/inventory');
      setItems(data);
    } catch { toast.error('Failed to load inventory'); }
    finally { setLoading(false); }
  };

  const fetchLogs = async () => {
    try {
      const { data } = await api.get('/inventory/logs');
      setLogs(data.data || data);
    } catch {}
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/inventory/${id}`, {
        stock_quantity: editing.stock_quantity,
        reason: editing.reason,
      });
      toast.success('Stock updated');
      setEditing(null);
      fetchInventory();
    } catch { toast.error('Failed to update'); }
  };

  const lowStockItems = items.filter(i => i.stock_quantity <= i.low_stock_threshold);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Inventory Management</h1>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
          <h3 className="font-semibold text-red-700 mb-2">⚠️ Low Stock Alert ({lowStockItems.length} items)</h3>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map(i => (
              <span key={i.id} className="bg-red-100 text-red-700 text-xs px-3 py-1 rounded-full">
                {i.name} — {i.stock_quantity} left
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-3 mb-6">
        {['stock', 'logs'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {tab === 'stock' ? '📦 Stock Levels' : '📜 Inventory Log'}
          </button>
        ))}
      </div>

      {activeTab === 'stock' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Current Stock</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Alert Threshold</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                {user?.role === 'admin' && <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{item.name}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.category?.icon} {item.category?.name}</td>
                  <td className="px-6 py-4">
                    {editing?.id === item.id ? (
                      <input type="number" min="0" value={editing.stock_quantity}
                        onChange={e => setEditing({...editing, stock_quantity: parseInt(e.target.value)})}
                        className="w-24 px-2 py-1 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    ) : (
                      <span className={`font-semibold ${item.stock_quantity <= item.low_stock_threshold ? 'text-red-500' : 'text-gray-800'}`}>
                        {item.stock_quantity}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.low_stock_threshold}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.stock_quantity === 0 ? 'bg-red-100 text-red-600' :
                      item.stock_quantity <= item.low_stock_threshold ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'}`}>
                      {item.stock_quantity === 0 ? 'Out of Stock' : item.stock_quantity <= item.low_stock_threshold ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  {user?.role === 'admin' && (
                    <td className="px-6 py-4 text-right">
                      {editing?.id === item.id ? (
                        <div className="flex items-center justify-end gap-2">
                          <input value={editing.reason} onChange={e => setEditing({...editing, reason: e.target.value})}
                            className="w-32 px-2 py-1 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                            placeholder="Reason..." />
                          <button onClick={() => handleUpdate(item.id)} className="text-green-600 text-sm font-medium hover:underline">Save</button>
                          <button onClick={() => setEditing(null)} className="text-gray-400 text-sm hover:underline">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setEditing({ id: item.id, stock_quantity: item.stock_quantity, reason: '' })}
                          className="text-blue-500 hover:text-blue-700 text-sm font-medium">Adjust</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Change</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Before → After</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Reason</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm font-medium text-gray-800">{log.menu_item?.name}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                      log.type === 'restock' ? 'bg-green-100 text-green-700' :
                      log.type === 'deduct' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-700'}`}>
                      {log.type}
                    </span>
                  </td>
                  <td className={`px-6 py-3 text-sm font-bold ${log.quantity_change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {log.quantity_change >= 0 ? '+' : ''}{log.quantity_change}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-500">{log.quantity_before} → {log.quantity_after}</td>
                  <td className="px-6 py-3 text-sm text-gray-400">{log.reason}</td>
                  <td className="px-6 py-3 text-xs text-gray-400">{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
