import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/common/AppLayout';

import Login from './components/auth/Login';
import Register from './components/auth/Register';
import AdminDashboard from './components/dashboard/AdminDashboard';
import MenuList from './components/menu/MenuList';
import POSInterface from './components/orders/POSInterface';
import OrderQueue from './components/orders/OrderQueue';
import InventoryTable from './components/inventory/InventoryTable';
import CustomerMenu from './pages/CustomerMenu';
import MyOrders from './pages/MyOrders';

// Users page (simple placeholder — full CRUD)
import UserManagement from './pages/UserManagement';
import ReportsPage from './pages/ReportsPage';
import CategoriesPage from './pages/CategoriesPage';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin')    return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'cashier')  return <Navigate to="/cashier/pos" replace />;
  return <Navigate to="/menu" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
          <Routes>
            {/* Public */}
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><AdminDashboard /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/menu" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><MenuList /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/categories" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><CategoriesPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/orders" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><OrderQueue /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/inventory" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><InventoryTable /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><ReportsPage /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout><UserManagement /></AppLayout>
              </ProtectedRoute>
            } />

            {/* Cashier routes */}
            <Route path="/cashier/pos" element={
              <ProtectedRoute roles={['cashier', 'admin']}>
                <AppLayout><POSInterface /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/cashier/orders" element={
              <ProtectedRoute roles={['cashier', 'admin']}>
                <AppLayout><OrderQueue /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/cashier/inventory" element={
              <ProtectedRoute roles={['cashier', 'admin']}>
                <AppLayout><InventoryTable /></AppLayout>
              </ProtectedRoute>
            } />

            {/* Customer routes */}
            <Route path="/menu" element={
              <ProtectedRoute roles={['customer', 'admin', 'cashier']}>
                <AppLayout><CustomerMenu /></AppLayout>
              </ProtectedRoute>
            } />
            <Route path="/my-orders" element={
              <ProtectedRoute roles={['customer']}>
                <AppLayout><MyOrders /></AppLayout>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
