import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function POSInterface() {
  const [menuItems, setMenuItems]     = useState([]);
  const [categories, setCategories]   = useState([]);
  const [filterCat, setFilterCat]     = useState('');
  const [search, setSearch]           = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes]             = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [lastOrder, setLastOrder]     = useState(null);
  const { items, addItem, updateQuantity, removeItem, clearCart, total, totalItems } = useCart();

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const [menuRes, catRes] = await Promise.all([
        api.get('/menu?available=true'),
        api.get('/categories'),
      ]);
      setMenuItems(menuRes.data);
      setCategories(catRes.data);
    } catch { toast.error('Failed to load menu'); }
  };

  const handleSubmitOrder = async () => {
    if (items.length === 0) { toast.error('Cart is empty'); return; }
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity })),
        payment_method: paymentMethod,
        notes,
      });
      toast.success(`Order ${data.order_number} created!`);
      setLastOrder(data);
      clearCart();
      setNotes('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = menuItems.filter(i =>
    (!filterCat || i.category_id == filterCat) &&
    (!search || i.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex h-[calc(100vh-0px)] overflow-hidden">
      {/* Left: Menu Grid */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-white">
          <div className="flex gap-3 mb-3">
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="flex-1 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
              placeholder="🔍 Search items..." />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setFilterCat('')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${!filterCat ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              All
            </button>
            {categories.map(c => (
              <button key={c.id} onClick={() => setFilterCat(c.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filterCat == c.id ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {c.icon} {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map(item => {
              const cartItem = items.find(i => i.menu_item_id === item.id);
              return (
                <button key={item.id} onClick={() => addItem(item)}
                  className={`bg-white rounded-2xl p-4 shadow-sm border-2 transition-all text-left hover:shadow-md hover:-translate-y-0.5 ${cartItem ? 'border-amber-400' : 'border-gray-100'}`}>
                  <div className="text-3xl mb-2 text-center">{item.category?.icon || '🍽️'}</div>
                  <p className="font-semibold text-gray-800 text-sm line-clamp-2">{item.name}</p>
                  <p className="text-amber-600 font-bold mt-1">₱{item.price}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-400">Stock: {item.stock_quantity}</span>
                    {cartItem && (
                      <span className="bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                        {cartItem.quantity}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-80 flex flex-col border-l bg-white">
        <div className="p-4 border-b">
          <h2 className="font-bold text-gray-800">Current Order</h2>
          <p className="text-sm text-gray-400">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-300">
              <div className="text-5xl mb-2">🛒</div>
              <p className="text-sm">Cart is empty</p>
            </div>
          ) : items.map(item => (
            <div key={item.menu_item_id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-amber-600">₱{(item.price * item.quantity).toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                  className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold flex items-center justify-center text-sm">−</button>
                <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                  className="w-7 h-7 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-700 font-bold flex items-center justify-center text-sm">+</button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Footer */}
        <div className="p-4 border-t space-y-3">
          <div className="flex justify-between text-lg font-bold text-gray-800">
            <span>Total</span>
            <span>₱{total.toFixed(2)}</span>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {['cash', 'card', 'gcash'].map(m => (
                <button key={m} onClick={() => setPaymentMethod(m)}
                  className={`py-2 text-xs rounded-lg font-medium capitalize transition-colors ${paymentMethod === m ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {m === 'cash' ? '💵' : m === 'card' ? '💳' : '📱'} {m}
                </button>
              ))}
            </div>
          </div>

          <textarea value={notes} onChange={e => setNotes(e.target.value)}
            className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            placeholder="Order notes..." rows={2} />

          <div className="flex gap-2">
            <button onClick={clearCart} disabled={items.length === 0}
              className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors">
              Clear
            </button>
            <button onClick={handleSubmitOrder} disabled={submitting || items.length === 0}
              className="flex-2 px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl disabled:opacity-50 transition-colors">
              {submitting ? '...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {lastOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">✅</div>
              <h2 className="text-xl font-bold text-gray-800">Order Placed!</h2>
              <p className="text-gray-500 text-sm">{lastOrder.order_number}</p>
            </div>
            <div className="border rounded-xl p-4 mb-4 space-y-2">
              {lastOrder.order_items?.map(i => (
                <div key={i.id} className="flex justify-between text-sm">
                  <span>{i.menu_item?.name} × {i.quantity}</span>
                  <span>₱{i.subtotal}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Total</span>
                <span>₱{lastOrder.total_amount}</span>
              </div>
            </div>
            <button onClick={() => setLastOrder(null)}
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition-colors">
              New Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
