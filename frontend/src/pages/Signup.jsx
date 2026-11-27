import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.email.trim()) return 'Email is required.';
    if (!form.password) return 'Password is required.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      };
      if (form.phoneNumber.trim()) payload.phoneNumber = form.phoneNumber.trim();
      await signup(payload);
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Signup failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface rounded-brand border border-brandBorder p-6 sm:p-8 shadow-brand">
        <div className="text-center mb-6">
          <span className="text-4xl">👋</span>
          <h1 className="mt-2 text-2xl font-extrabold text-primary">Create Account</h1>
          <p className="text-xs text-brandMuted mt-1">Join FindIt and help reunite lost items</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. John Doe"
              value={form.name}
              onChange={handleChange}
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Phone Number <span className="text-brandMuted font-normal">(optional)</span>
            </label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="+91 9876543210"
              value={form.phoneNumber}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brandDark mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-brandBorder text-sm text-brandDark placeholder-brandMuted bg-surface outline-none focus:border-secondary focus:ring-2 focus:ring-teal-500/15 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg font-bold text-white text-sm bg-secondary hover:bg-secondary-hover shadow-sm active:scale-[0.99] disabled:opacity-50 transition-all mt-2"
          >
            {loading ? '⏳ Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-brandBorder text-center text-xs text-brandMuted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-secondary hover:underline">
            Sign in →
          </Link>
        </div>
      </div>
    </div>
  );
}
