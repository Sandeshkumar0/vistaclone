import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { getPostLoginPath } from '../utils/postLoginPath';

export default function Signup() {
  useDocumentTitle('Signup');
  const { signup, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CUSTOMER' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(getPostLoginPath(user?.role), { replace: true });
    }
  }, [isAuthenticated, navigate, user?.role]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const data = await signup(form);
      const targetPath = getPostLoginPath(data.user?.role);
      navigate(targetPath, { replace: true });
      window.setTimeout(() => {
        if (window.location.pathname !== targetPath) {
          window.location.replace(targetPath);
        }
      }, 0);
    } catch (signupError) {
      setError(signupError.response?.data?.message || signupError.message || 'Signup failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-[28px] border border-line bg-white/90 p-6 shadow-soft">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-teal-700">Create account</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Signup in seconds</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Choose customer or seller. Admin accounts are still managed separately.
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Name</span>
          <input
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
            placeholder="Your name"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
            placeholder="Create a password"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Role</span>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3 outline-none transition focus:border-teal-500"
          >
            <option value="CUSTOMER">Customer</option>
            <option value="SELLER">Seller</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>

        {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

        <Button type="submit" className="w-full" size="lg" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Signup'}
        </Button>
      </form>

      <p className="mt-5 text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-teal-700 hover:text-teal-800">
          Login
        </Link>
      </p>
    </div>
  );
}
