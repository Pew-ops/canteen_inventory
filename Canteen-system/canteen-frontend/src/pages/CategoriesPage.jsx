import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [form, setForm]             = useState({ name: '', description: '', icon: '', color: '#F59E0B' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await api.put(`/categories/${editItem.id}`, form);
        toast.success('Category updated!');
      } else {
        await api.post('/categories', form);
        toast.success('Category added!');
      }
      setShowForm(false);
      setEditItem(null);
      setForm({ name: '', description: '', icon: '', color: '#F59E0B' });
      fetchCategories();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category? Items in this category will lose their category.')) return;
    try { await api.delete(`/categories/${id}`); toast.success('Deleted'); fetchCategories(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
        <button onClick={() => { setEditItem(null); setForm({ name: '', description: '', icon: '', color: '#F59E0B' }); setShowForm(true); }}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium">
          + Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => (
          <div key={cat.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
              style={{ backgroundColor: cat.color + '20', border: `2px solid ${cat.color}40` }}>
              {cat.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800">{cat.name}</h3>
              <p className="text-xs text-gray-400 truncate">{cat.description}</p>
              <p className="text-xs text-gray-500 mt-0.5">{cat.menu_items_count ?? 0} items</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => { setEditItem(cat); setForm(cat); setShowForm(true); }}
                className="text-xs text-blue-500 hover:underline">Edit</button>
              <button onClick={() => handleDelete(cat.id)}
                className="text-xs text-red-400 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-800">{editItem ? 'Edit' : 'Add'} Category</h2>
              <button onClick={() => setShowForm(false)} className="text-2xl text-gray-400">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Name *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                <input value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Icon (emoji)</label>
                  <input value={form.icon || ''} onChange={e => setForm({...form, icon: e.target.value})}
                    className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-2xl text-center" placeholder="🍽️" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Color</label>
                  <input type="color" value={form.color || '#F59E0B'} onChange={e => setForm({...form, color: e.target.value})}
                    className="w-full h-10 border rounded-xl cursor-pointer" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 border rounded-xl text-gray-600 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
