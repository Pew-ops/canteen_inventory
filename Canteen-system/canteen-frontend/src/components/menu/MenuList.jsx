import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

function MenuForm({ item, categories, onSave, onClose }) {
  const [form, setForm] = useState(item || {
    category_id: '', name: '', description: '', price: '', stock_quantity: '', low_stock_threshold: 10, is_available: true,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item?.id) {
        await api.put(`/menu/${item.id}`, form);
        toast.success('Item updated!');
      } else {
        await api.post('/menu', form);
        toast.success('Item added!');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800">{item ? 'Edit Item' : 'Add Menu Item'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Name *</label>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" placeholder="Item name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Category *</label>
              <select required value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                <option value="">Select...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Price (₱) *</label>
              <input required type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Stock Qty *</label>
              <input required type="number" min="0" value={form.stock_quantity} onChange={e => setForm({...form, stock_quantity: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Low Stock Alert</label>
              <input type="number" min="0" value={form.low_stock_threshold} onChange={e => setForm({...form, low_stock_threshold: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" rows={2} />
            </div>
            <div className="col-span-2 flex items-center gap-3">
              <input type="checkbox" id="available" checked={form.is_available} onChange={e => setForm({...form, is_available: e.target.checked})}
                className="w-4 h-4 accent-amber-500" />
              <label htmlFor="available" className="text-sm text-gray-600">Available for ordering</label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MenuList() {
  const [items, setItems]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filterCat, setFilterCat]   = useState('');
  const [editItem, setEditItem]     = useState(null);
  const [showForm, setShowForm]     = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [menuRes, catRes] = await Promise.all([api.get('/menu'), api.get('/categories')]);
      setItems(menuRes.data);
      setCategories(catRes.data);
    } catch { toast.error('Failed to load menu'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    try { await api.delete(`/menu/${id}`); toast.success('Deleted'); fetchData(); }
    catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try { await api.patch(`/menu/${id}/toggle`); fetchData(); }
    catch { toast.error('Failed to toggle'); }
  };

  const filtered = items.filter(i =>
    (!filterCat || i.category_id == filterCat) &&
    (!search || i.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Menu Management</h1>
        <button onClick={() => { setEditItem(null); setShowForm(true); }}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium transition-colors">
          + Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400"
          placeholder="🔍 Search menu items..." />
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          className="px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Item</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      <p className="text-xs text-gray-400 line-clamp-1">{item.description}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{item.category?.icon} {item.category?.name}</span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-800">₱{item.price}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${item.stock_quantity <= item.low_stock_threshold ? 'text-red-500' : 'text-gray-700'}`}>
                      {item.stock_quantity}
                      {item.stock_quantity <= item.low_stock_threshold && ' ⚠️'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleToggle(item.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${item.is_available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {item.is_available ? '✓ Available' : '✗ Unavailable'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => { setEditItem(item); setShowForm(true); }}
                      className="text-blue-500 hover:text-blue-700 text-sm font-medium mr-3">Edit</button>
                    <button onClick={() => handleDelete(item.id)}
                      className="text-red-400 hover:text-red-600 text-sm font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">No items found</div>
          )}
        </div>
      )}

      {showForm && (
        <MenuForm
          item={editItem}
          categories={categories}
          onSave={() => { setShowForm(false); fetchData(); }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
