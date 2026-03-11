import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function CustomerMenu() {
  const [items, setItems]           = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterCat, setFilterCat]   = useState('');
  const [search, setSearch]         = useState('');
  const [loading, setLoading]       = useState(true);
  const [showCart, setShowCart]     = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [submitting, setSubmitting] = useState(false);
  const { items: cartItems, addItem, updateQuantity, clearCart, total, totalItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [menuRes, catRes] = await Promise.all([api.get('/menu?available=true'), api.get('/categories')]);
      setItems(menuRes.data);
      setCategories(catRes.data);
    } catch { toast.error('Failed to load menu'); }
    finally { setLoading(false); }
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) return;
    setSubmitting(true);
    try {
      await api.post('/orders', {
        items: cartItems.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity })),
        payment_method: paymentMethod,
      });
      toast.success('🎉 Order placed! Track it in My Orders.');
      clearCart();
      setShowCart(false);
      navigate('/my-orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = items.filter(i =>
    (!filterCat || i.category_id == filterCat) &&
    (!search || i.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-5xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🍽️ Today's Menu</h1>
          <p className="text-sm text-gray-400">{items.length} items available</p>
        </div>
        <button onClick={() => setShowCart(true)} className="relative p-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl transition-colors shadow-md">
          🛒
          {totalItems > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
              {totalItems}
            </span>
          )}
        </button>
      </div>

      {/* Search + Categories */}
      <div className="mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 mb-3"
          placeholder="Search food & drinks..." />
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setFilterCat('')}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${!filterCat ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
            All
          </button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setFilterCat(c.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${filterCat == c.id ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-40 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(item => {
            const cartItem = cartItems.find(i => i.menu_item_id === item.id);
            return (
              <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 text-center text-4xl">
                  {item.category?.icon || '🍽️'}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">{item.name}</h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-1">{item.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-amber-600">₱{item.price}</span>
                    {cartItem ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
                          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-sm flex items-center justify-center">−</button>
                        <span className="text-sm font-medium w-5 text-center">{cartItem.quantity}</span>
                        <button onClick={() => addItem(item)}
                          className="w-7 h-7 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-700 font-bold text-sm flex items-center justify-center">+</button>
                      </div>
                    ) : (
                      <button onClick={() => addItem(item)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-colors">
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-sm flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">Your Cart</h2>
              <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cartItems.map(item => (
                <div key={item.menu_item_id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-amber-600">₱{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                      className="w-7 h-7 rounded-full bg-gray-200 font-bold text-sm flex items-center justify-center">−</button>
                    <span className="w-5 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                      className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 font-bold text-sm flex items-center justify-center">+</button>
                  </div>
                </div>
              ))}
              {cartItems.length === 0 && (
                <div className="text-center py-12 text-gray-300">
                  <div className="text-5xl mb-2">🛒</div>
                  <p>Cart is empty</p>
                </div>
              )}
            </div>
            <div className="p-4 border-t space-y-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-amber-600">₱{total.toFixed(2)}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['cash', 'card', 'gcash'].map(m => (
                  <button key={m} onClick={() => setPaymentMethod(m)}
                    className={`py-2 text-xs rounded-lg capitalize transition-colors ${paymentMethod === m ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {m}
                  </button>
                ))}
              </div>
              <button onClick={placeOrder} disabled={submitting || cartItems.length === 0}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl disabled:opacity-50 transition-colors">
                {submitting ? 'Placing...' : `Place Order • ₱${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
