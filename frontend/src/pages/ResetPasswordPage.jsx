import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';

import AuthLayout from '../layouts/AuthLayout';
import { authService } from '../services/authService';

const ResetPasswordPage = () => {
  const { resettoken } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await authService.resetPassword(resettoken, password);
      navigate('/login', { state: { message: 'Password reset successful. Please log in.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setSubmitting(false);
    }
  };

  const strength = password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : 3;
  const strengthLabel = ['', 'Weak', 'Good', 'Strong'];
  const strengthColor = ['', 'var(--danger)', 'var(--warning)', 'var(--success)'];

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Choose a strong password for your account."
      alternateText="Changed your mind?"
      alternatePath="/login"
      alternateLabel="Back to Login"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label style={{ position: 'relative' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldCheck size={14} /> New Password
          </span>
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            required
            minLength={6}
            placeholder="At least 6 characters"
            onChange={(e) => setPassword(e.target.value)}
            style={{ paddingRight: '2.5rem' }}
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            style={{ position: 'absolute', right: '0.75rem', top: '2.1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>

        {password.length > 0 && (
          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center', marginTop: '-0.5rem' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                flex: 1,
                height: 4,
                borderRadius: 4,
                background: i <= strength ? strengthColor[strength] : '#e5e7eb',
                transition: 'background 0.3s'
              }} />
            ))}
            <span style={{ fontSize: '0.8rem', color: strengthColor[strength], fontWeight: 600, minWidth: 40 }}>
              {strengthLabel[strength]}
            </span>
          </div>
        )}

        <label style={{ position: 'relative' }}>
          <span>Confirm Password</span>
          <input
            type={showConfirm ? 'text' : 'password'}
            value={confirm}
            required
            placeholder="Re-enter password"
            onChange={(e) => setConfirm(e.target.value)}
            style={{
              paddingRight: '2.5rem',
              borderColor: confirm && confirm !== password ? 'var(--danger)' : undefined
            }}
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            style={{ position: 'absolute', right: '0.75rem', top: '2.1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>

        {error ? <div className="feedback-banner error">{error}</div> : null}

        <button type="submit" className="button primary wide" disabled={submitting}>
          {submitting ? 'Saving...' : 'Reset Password'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
