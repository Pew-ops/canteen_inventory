import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = {
  admin: [
    { to: '/admin/dashboard',  label: 'Dashboard',  icon: '📊' },
    { to: '/admin/menu',       label: 'Menu',        icon: '🍽️' },
    { to: '/admin/categories', label: 'Categories',  icon: '🏷️' },
    { to: '/admin/orders',     label: 'Orders',      icon: '📋' },
    { to: '/admin/inventory',  label: 'Inventory',   icon: '📦' },
    { to: '/admin/reports',    label: 'Reports',     icon: '📈' },
    { to: '/admin/users',      label: 'Users',       icon: '👥' },
  ],
  cashier: [
    { to: '/cashier/pos',      label: 'Point of Sale', icon: '🛒' },
    { to: '/cashier/orders',   label: 'Order Queue',   icon: '📋' },
    { to: '/cashier/inventory',label: 'Inventory',     icon: '📦' },
  ],
  customer: [
    { to: '/menu',             label: 'Menu',         icon: '🍽️' },
    { to: '/my-orders',        label: 'My Orders',    icon: '📋' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const items = navItems[user?.role] || [];

  const roleColors = { admin: 'amber', cashier: 'blue', customer: 'green' };
  const color = roleColors[user?.role] || 'amber';

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-xl">🍽️</div>
          <div>
            <h1 className="font-bold text-white">Canteen Hub</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full bg-${color}-500/20 text-${color}-300 capitalize`}>
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {items.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-amber-500 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center font-semibold text-sm">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-xl transition-colors"
        >
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}
