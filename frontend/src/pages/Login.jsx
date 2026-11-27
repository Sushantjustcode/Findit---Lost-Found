import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Invalid email or password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface rounded-brand border border-brandBorder p-6 sm:p-8 shadow-brand">
        <div className="text-center mb-6">
          <span className="text-4xl">🔍</span>
          <h1 className="mt-2 text-2xl font-extrabold text-primary">Welcome Back</h1>
          <p className="text-xs text-brandMuted mt-1">Sign in to your FindIt account</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Password
            </label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm bg-secondary hover:bg-secondary-hover shadow-sm active:scale-[0.99] disabled:opacity-50 transition-all mt-2"
          >
            {loading ? '⏳ Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-brandBorder text-center text-xs text-brandMuted">
          Don't have an account?{' '}
          <Link to="/signup" className="font-bold text-secondary hover:underline">
            Create an account →
          </Link>
        </div>
      </div>
    </div>
  );
}
