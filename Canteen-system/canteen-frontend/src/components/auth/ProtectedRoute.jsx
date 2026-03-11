import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin')    return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'cashier')  return <Navigate to="/cashier/pos" replace />;
    return <Navigate to="/menu" replace />;
  }

  return children;
}
