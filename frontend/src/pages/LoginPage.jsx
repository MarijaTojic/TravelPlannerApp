import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email je obavezan';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Unesite validan email';
    if (!form.password) e.password = 'Lozinka je obavezna';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setServerError('');
    try {
      await login(form.email, form.password);
      navigate(location.state?.from?.pathname || '/dashboard');
    } catch (err) {
      setServerError(err.message || 'Pogrešan email ili lozinka');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <span className="auth-brand-icon">✈️</span>
          <span className="auth-brand-name">TravelPlanner</span>
        </div>
        <h1 className="auth-tagline">Planirajte savršeno putovanje</h1>
        <p className="auth-sub">Organizujte destinacije, aktivnosti, budžet i packing listu na jednom mjestu.</p>
        <div className="auth-features">
          <div className="auth-feature">🗺️ Upravljanje destinacijama</div>
          <div className="auth-feature">📅 Dnevni plan aktivnosti</div>
          <div className="auth-feature">💰 Praćenje budžeta</div>
          <div className="auth-feature">✅ Packing lista</div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-title">Dobro došli nazad</h2>
          <p className="auth-desc">Prijavite se na vaš nalog</p>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Email adresa</label>
              <input
                className={`form-control ${errors.email ? 'error' : ''}`}
                type="email" name="email"
                placeholder="vasa@email.com"
                value={form.email} onChange={handleChange}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Lozinka</label>
              <input
                className={`form-control ${errors.password ? 'error' : ''}`}
                type="password" name="password"
                placeholder="Unesite lozinku"
                value={form.password} onChange={handleChange}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
              {loading ? 'Prijavljivanje...' : 'Prijava'}
            </button>
          </form>

          <p className="auth-switch">
            Nemate nalog? <Link to="/register">Registrujte se</Link>
          </p>
        </div>
      </div>
    </div>
  );
}