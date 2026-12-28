import { useState } from 'react';

export default function TripFormModal({ plan, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: plan?.name || '',
    description: plan?.description || '',
    startDate: plan?.startDate?.slice(0, 10) || '',
    endDate: plan?.endDate?.slice(0, 10) || '',
    budget: plan?.budget || '',
    notes: plan?.notes || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Naziv putovanja je obavezan';
    if (!form.startDate) e.startDate = 'Datum polaska je obavezan';
    if (!form.endDate) e.endDate = 'Datum povratka je obavezan';
    if (form.startDate && form.endDate && form.endDate <= form.startDate)
      e.endDate = 'Datum povratka mora biti nakon datuma polaska';
    if (!form.budget && form.budget !== 0) e.budget = 'Budžet je obavezan';
    else if (Number(form.budget) < 0) e.budget = 'Budžet ne može biti negativan';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit({ ...form, budget: Number(form.budget) });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{plan ? 'Uredi putovanje' : 'Novo putovanje'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Naziv putovanja *</label>
            <input className={`form-control ${errors.name ? 'error' : ''}`}
              name="name" placeholder="npr. Ljetovanje u Grčkoj"
              value={form.name} onChange={handleChange} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Opis</label>
            <textarea className="form-control" name="description"
              placeholder="Kratki opis putovanja..."
              value={form.description} onChange={handleChange} rows={2} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Datum polaska *</label>
              <input className={`form-control ${errors.startDate ? 'error' : ''}`}
                type="date" name="startDate"
                value={form.startDate} onChange={handleChange} />
              {errors.startDate && <span className="form-error">{errors.startDate}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Datum povratka *</label>
              <input className={`form-control ${errors.endDate ? 'error' : ''}`}
                type="date" name="endDate" min={form.startDate}
                value={form.endDate} onChange={handleChange} />
              {errors.endDate && <span className="form-error">{errors.endDate}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Planirani budžet (KM) *</label>
            <input className={`form-control ${errors.budget ? 'error' : ''}`}
              type="number" name="budget" min="0" placeholder="0"
              value={form.budget} onChange={handleChange} />
            {errors.budget && <span className="form-error">{errors.budget}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Napomene</label>
            <textarea className="form-control" name="notes"
              placeholder="Dodatne napomene..."
              value={form.notes} onChange={handleChange} rows={3} />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Otkaži</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Čuvanje...' : plan ? 'Sačuvaj izmjene' : 'Kreiraj putovanje'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}