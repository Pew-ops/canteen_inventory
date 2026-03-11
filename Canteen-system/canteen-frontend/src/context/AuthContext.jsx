import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // Axios instance with baseURL from VITE_API_URL
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [loading, setLoading] = useState(false);

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/login', { email, password });

      // Store token & user in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);

      toast.success(`Welcome back, ${data.user.name}!`);

      // Role-based navigation
      if (data.user.role === 'admin') navigate('/admin/dashboard');
      else if (data.user.role === 'cashier') navigate('/cashier/pos');
      else navigate('/menu');

      return data.user;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (name, email, password, password_confirmation) => {
    setLoading(true);
    try {
      const { data } = await api.post('/register', { name, email, password, password_confirmation });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);

      toast.success(`Account created! Welcome, ${data.user.name}!`);

      // Navigate based on role
      if (data.user.role === 'admin') navigate('/admin/dashboard');
      else if (data.user.role === 'cashier') navigate('/cashier/pos');
      else navigate('/menu');

      return data.user;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    setLoading(true);
    try {
      await api.post('/logout', null, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
    } catch {
      // Ignore errors on logout
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setLoading(false);
      navigate('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);