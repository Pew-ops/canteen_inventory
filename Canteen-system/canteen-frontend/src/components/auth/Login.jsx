import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../../services/api';


export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'cashier') navigate('/cashier/pos');
      else navigate('/menu');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-500 rounded-2xl shadow-lg mb-4">
            <span className="text-4xl">🍽️</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Canteen Hub</h1>
          <p className="text-gray-500 mt-1">School Canteen Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-xl font-semibold text-gray-700 mb-6">Sign in to your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-600 mb-1">
                Email Address
              </label>
              <input
                id="email"                 // Added id
                name="email"               // Added name
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 transition"
                placeholder="you@example.com"
                autoComplete="email"       // Optional but improves autofill
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-600 mb-1">
                Password
              </label>
              <input
                id="password"             // Added id
                name="password"           // Added name
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-400 transition"
                placeholder="••••••••"
                autoComplete="current-password" // Optional but improves autofill
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold rounded-xl transition-colors shadow-md"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-sm text-gray-500 text-center mb-3">Demo Accounts</p>
            <div className="grid grid-cols-3 gap-2 text-xs text-center">
              {[
                { label: 'Admin', email: 'admin@canteen.com' },
                { label: 'Cashier', email: 'cashier@canteen.com' },
                { label: 'Customer', email: 'customer@canteen.com' },
              ].map((acc) => (
                <button
                  key={acc.label}
                  onClick={() => setForm({ email: acc.email, password: 'password' })}
                  className="p-2 bg-gray-50 hover:bg-amber-50 rounded-lg border border-gray-200 transition-colors"
                >
                  <div className="font-medium text-gray-700">{acc.label}</div>
                  <div className="text-gray-400 truncate">{acc.email.split('@')[0]}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-center text-gray-500 mt-4">
            No account?{' '}
            <Link to="/register" className="text-amber-600 font-medium hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}