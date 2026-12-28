import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Ime je obavezno';
    if (!form.lastName.trim()) e.lastName = 'Prezime je obavezno';
    if (!form.email.trim()) e.email = 'Email je obavezan';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Unesite validan email';
    if (!form.password) e.password = 'Lozinka je obavezna';
    else if (form.password.length < 6) e.password = 'Lozinka mora imati najmanje 6 karaktera';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Lozinke se ne poklapaju';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setServerError('');
    try {
      await register(form.firstName, form.lastName, form.email, form.password);
      navigate('/login', { state: { message: 'Registracija uspješna! Prijavite se.' } });
    } catch (err) {
      setServerError(err.message || 'Greška pri registraciji');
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
        <h1 className="auth-tagline">Vaše putovanje počinje ovdje</h1>
        <p className="auth-sub">Kreirajte nalog i počnite planirati nezaboravna putovanja.</p>
        <div className="auth-features">
          <div className="auth-feature">🌍 Neograničeni planovi putovanja</div>
          <div className="auth-feature">👥 Dijeljenje planova sa prijateljima</div>
          <div className="auth-feature">📊 Detaljna analiza troškova</div>
          <div className="auth-feature">🗓️ Kalendarski prikaz aktivnosti</div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-title">Kreirajte nalog</h2>
          <p className="auth-desc">Besplatno se registrujte</p>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Ime</label>
                <input className={`form-control ${errors.firstName ? 'error' : ''}`}
                  type="text" name="firstName" placeholder="Marko"
                  value={form.firstName} onChange={handleChange} />
                {errors.firstName && <span className="form-error">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Prezime</label>
                <input className={`form-control ${errors.lastName ? 'error' : ''}`}
                  type="text" name="lastName" placeholder="Marković"
                  value={form.lastName} onChange={handleChange} />
                {errors.lastName && <span className="form-error">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email adresa</label>
              <input className={`form-control ${errors.email ? 'error' : ''}`}
                type="email" name="email" placeholder="vasa@email.com"
                value={form.email} onChange={handleChange} />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Lozinka</label>
              <input className={`form-control ${errors.password ? 'error' : ''}`}
                type="password" name="password" placeholder="Minimum 6 karaktera"
                value={form.password} onChange={handleChange} />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Potvrdi lozinku</label>
              <input className={`form-control ${errors.confirmPassword ? 'error' : ''}`}
                type="password" name="confirmPassword" placeholder="Ponovite lozinku"
                value={form.confirmPassword} onChange={handleChange} />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
              {loading ? 'Registracija...' : 'Registrujte se'}
            </button>
          </form>

          <p className="auth-switch">
            Već imate nalog? <Link to="/login">Prijavite se</Link>
          </p>
        </div>
      </div>
    </div>
  );
}