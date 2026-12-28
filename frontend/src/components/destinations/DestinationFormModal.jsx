import { useState } from 'react';

export default function DestinationFormModal({ destination, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: destination?.name || '',
    location: destination?.location || '',
    arrivalDate: destination?.arrivalDate?.slice(0, 10) || '',
    departureDate: destination?.departureDate?.slice(0, 10) || '',
    description: destination?.description || '',
    notes: destination?.notes || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Naziv je obavezan';
    if (!form.arrivalDate) e.arrivalDate = 'Datum dolaska je obavezan';
    if (!form.departureDate) e.departureDate = 'Datum odlaska je obavezan';
    if (form.arrivalDate && form.departureDate && form.departureDate <= form.arrivalDate)
      e.departureDate = 'Datum odlaska mora biti nakon dolaska';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try { await onSubmit(form); } finally { setLoading(false); }
  };

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{destination ? 'Uredi destinaciju' : 'Nova destinacija'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Naziv destinacije *</label>
            <input className={`form-control ${errors.name ? 'error' : ''}`}
              name="name" placeholder="npr. Atina" value={form.name} onChange={handleChange} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Lokacija</label>
            <input className="form-control" name="location" placeholder="Grad, Zemlja"
              value={form.location} onChange={handleChange} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Datum dolaska *</label>
              <input className={`form-control ${errors.arrivalDate ? 'error' : ''}`}
                type="date" name="arrivalDate" value={form.arrivalDate} onChange={handleChange} />
              {errors.arrivalDate && <span className="form-error">{errors.arrivalDate}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Datum odlaska *</label>
              <input className={`form-control ${errors.departureDate ? 'error' : ''}`}
                type="date" name="departureDate" min={form.arrivalDate} value={form.departureDate} onChange={handleChange} />
              {errors.departureDate && <span className="form-error">{errors.departureDate}</span>}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Opis</label>
            <textarea className="form-control" name="description" rows={2}
              placeholder="Kratak opis destinacije..." value={form.description} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Napomene</label>
            <textarea className="form-control" name="notes" rows={2}
              placeholder="Napomene, savjeti..." value={form.notes} onChange={handleChange} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Otkaži</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Čuvanje...' : destination ? 'Sačuvaj' : 'Dodaj destinaciju'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}