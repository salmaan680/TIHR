import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const successMessage = location.state?.message || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const user = await login(form, rememberMe);

      // Role-based redirect
      const role = user?.role;
      let dest = location.state?.from?.pathname || '/';
      navigate(dest, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to continue managing tourism investment operations."
      alternateText="Need an account?"
      alternatePath="/register"
      alternateLabel="Create one"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {successMessage ? (
          <div className="feedback-banner success">{successMessage}</div>
        ) : null}

        <label>
          <span>Email address</span>
          <input
            type="email"
            id="login-email"
            autoComplete="email"
            value={form.email}
            required
            placeholder="you@example.com"
            onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))}
          />
        </label>

        <label style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Password</span>
            <Link
              to="/forgot-password"
              style={{
                fontSize: '0.82rem',
                color: 'var(--primary)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Forgot Password?
            </Link>
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            id="login-password"
            autoComplete="current-password"
            value={form.password}
            required
            placeholder="Enter your password"
            onChange={(e) => setForm((c) => ({ ...c, password: e.target.value }))}
            style={{ paddingRight: '2.75rem' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            style={{
              position: 'absolute',
              right: '0.85rem',
              top: '2.25rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#6b7280',
              padding: '0',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>

        <label
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            marginTop: '-0.25rem',
          }}
        >
          <input
            type="checkbox"
            id="login-remember"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            style={{ width: 'auto', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '0.88rem', color: '#4b5563', marginBottom: 0 }}>
            Remember me for 7 days
          </span>
        </label>

        {error ? <div className="feedback-banner error">{error}</div> : null}

        <button
          type="submit"
          id="login-submit"
          className="button primary wide"
          disabled={submitting}
          style={{ marginTop: '0.25rem' }}
        >
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
