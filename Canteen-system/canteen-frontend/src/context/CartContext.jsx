import { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = useCallback((menuItem, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menu_item_id === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menu_item_id === menuItem.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, {
        menu_item_id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity,
      }];
    });
  }, []);

  const updateQuantity = useCallback((menu_item_id, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.menu_item_id !== menu_item_id));
    } else {
      setItems((prev) =>
        prev.map((i) => i.menu_item_id === menu_item_id ? { ...i, quantity } : i)
      );
    }
  }, []);

  const removeItem  = useCallback((menu_item_id) => setItems((prev) => prev.filter((i) => i.menu_item_id !== menu_item_id)), []);
  const clearCart   = useCallback(() => setItems([]), []);
  const total       = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems  = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, total, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

// ✅ Only export useCart here
export const useCart = () => useContext(CartContext);