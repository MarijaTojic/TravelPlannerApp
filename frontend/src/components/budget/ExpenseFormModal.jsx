import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../../models/index';

export default function ExpenseFormModal({ expense, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: expense?.name || '',
    category: expense?.category || 'other',
    amount: expense?.amount || '',
    date: expense?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    description: expense?.description || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Naziv troška je obavezan';
    if (!form.amount && form.amount !== 0) e.amount = 'Iznos je obavezan';
    else if (Number(form.amount) < 0) e.amount = 'Iznos ne može biti negativan';
    if (!form.date) e.date = 'Datum je obavezan';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try { await onSubmit({ ...form, amount: Number(form.amount) }); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{expense ? 'Uredi trošak' : 'Novi trošak'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Naziv troška *</label>
            <input className={`form-control ${errors.name ? 'error' : ''}`}
              name="name" placeholder="npr. Avionska karta" value={form.name} onChange={handleChange} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Kategorija</label>
              <select className="form-control" name="category" value={form.category} onChange={handleChange}>
                {EXPENSE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Iznos (KM) *</label>
              <input className={`form-control ${errors.amount ? 'error' : ''}`}
                type="number" name="amount" min="0" step="0.01" placeholder="0.00"
                value={form.amount} onChange={handleChange} />
              {errors.amount && <span className="form-error">{errors.amount}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Datum *</label>
            <input className={`form-control ${errors.date ? 'error' : ''}`}
              type="date" name="date" value={form.date} onChange={handleChange} />
            {errors.date && <span className="form-error">{errors.date}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Opis</label>
            <textarea className="form-control" name="description" rows={2}
              placeholder="Napomene o trošku..." value={form.description} onChange={handleChange} />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Otkaži</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Čuvanje...' : expense ? 'Sačuvaj' : 'Dodaj trošak'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}