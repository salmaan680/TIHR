import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'investor',
    organizationName: '',
    nationality: 'Kenyan',
    address: '',
    sector: 'Tourism',
    investorType: 'local',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateField = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await register(form);
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Register as an investor or hotel owner and start your workflow."
      alternateText="Already have an account?"
      alternatePath="/login"
      alternateLabel="Sign in"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-grid compact">
          <label>
            <span>Full Name</span>
            <input type="text" value={form.name} required onChange={(event) => updateField('name', event.target.value)} />
          </label>

          <label>
            <span>Email</span>
            <input type="email" value={form.email} required onChange={(event) => updateField('email', event.target.value)} />
          </label>

          <label>
            <span>Password</span>
            <input type="password" value={form.password} required onChange={(event) => updateField('password', event.target.value)} />
          </label>

          <label>
            <span>Phone</span>
            <input type="tel" value={form.phone} onChange={(event) => updateField('phone', event.target.value)} />
          </label>

          <label className="span-2">
            <span>Role</span>
            <select value={form.role} onChange={(event) => updateField('role', event.target.value)}>
              <option value="investor">Investor</option>
              <option value="hotel-owner">Hotel Owner</option>
            </select>
          </label>

          {form.role === 'investor' ? (
            <>
              <label className="span-2">
                <span>Organization Name</span>
                <input
                  type="text"
                  value={form.organizationName}
                  onChange={(event) => updateField('organizationName', event.target.value)}
                />
              </label>

              <label>
                <span>Nationality</span>
                <input
                  type="text"
                  value={form.nationality}
                  onChange={(event) => updateField('nationality', event.target.value)}
                />
              </label>

              <label>
                <span>Sector</span>
                <input type="text" value={form.sector} onChange={(event) => updateField('sector', event.target.value)} />
              </label>

              <label>
                <span>Investor Type</span>
                <select value={form.investorType} onChange={(event) => updateField('investorType', event.target.value)}>
                  <option value="local">Local</option>
                  <option value="foreign">Foreign</option>
                  <option value="joint">Joint</option>
                </select>
              </label>

              <label>
                <span>Address</span>
                <input type="text" value={form.address} onChange={(event) => updateField('address', event.target.value)} />
              </label>
            </>
          ) : null}
        </div>

        {error ? <div className="feedback-banner error">{error}</div> : null}

        <button type="submit" className="button primary wide" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
