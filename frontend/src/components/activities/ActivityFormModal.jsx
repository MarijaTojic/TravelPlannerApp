import { useState } from 'react';

export default function ActivityFormModal({ activity, defaultDate, planStartDate, planEndDate, onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: activity?.name || '',
    date: activity?.date?.slice(0, 10) || defaultDate || '',
    time: activity?.time || '',
    location: activity?.location || '',
    description: activity?.description || '',
    estimatedCost: activity?.estimatedCost || '',
    status: activity?.status || 'planned',
    latitude: activity?.latitude || '',
    longitude: activity?.longitude || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Naziv aktivnosti je obavezan';
    if (!form.date) e.date = 'Datum je obavezan';
    if (form.estimatedCost && Number(form.estimatedCost) < 0)
      e.estimatedCost = 'Trošak ne može biti negativan';
    return e;
  };

  const handleGeocode = async () => {
    if (!form.location.trim()) return;
    setGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(form.location)}&limit=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        setForm(f => ({
          ...f,
          latitude: parseFloat(data[0].lat).toFixed(6),
          longitude: parseFloat(data[0].lon).toFixed(6),
        }));
      } else {
        alert('Lokacija nije pronadjena. Unesite koordinate rucno.');
      }
    } catch {
      alert('Greška pri pretrazi lokacije.');
    } finally {
      setGeocoding(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        estimatedCost: Number(form.estimatedCost) || 0,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
      });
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
          <h2 className="modal-title">{activity ? 'Uredi aktivnost' : 'Nova aktivnost'}</h2>
          <button className="modal-close" onClick={onClose}>X</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Naziv aktivnosti *</label>
            <input className={`form-control ${errors.name ? 'error' : ''}`}
              name="name" placeholder="npr. Posjet Akropolju"
              value={form.name} onChange={handleChange} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Datum *</label>
              <input className={`form-control ${errors.date ? 'error' : ''}`}
                type="date" name="date"
                min={planStartDate?.slice(0, 10)}
                max={planEndDate?.slice(0, 10)}
                value={form.date} onChange={handleChange} />
              {errors.date && <span className="form-error">{errors.date}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Vrijeme</label>
              <input className="form-control" type="time" name="time"
                value={form.time} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Lokacija</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="form-control" name="location"
                placeholder="npr. Akropolj, Atina"
                value={form.location} onChange={handleChange} style={{ flex: 1 }} />
              <button type="button" className="btn btn-outline btn-sm"
                onClick={handleGeocode} disabled={geocoding || !form.location.trim()}>
                {geocoding ? '...' : 'Pronadji'}
              </button>
            </div>
            <span style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4, display: 'block' }}>
              Klikni "Pronadji" da automatski popuni koordinate
            </span>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input className="form-control" name="latitude" placeholder="npr. 37.9715"
                value={form.latitude} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input className="form-control" name="longitude" placeholder="npr. 23.7267"
                value={form.longitude} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Procijenjeni trosak (KM)</label>
              <input className={`form-control ${errors.estimatedCost ? 'error' : ''}`}
                type="number" name="estimatedCost" min="0" placeholder="0"
                value={form.estimatedCost} onChange={handleChange} />
              {errors.estimatedCost && <span className="form-error">{errors.estimatedCost}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" name="status"
                value={form.status} onChange={handleChange}>
                <option value="planned">Planirano</option>
                <option value="reserved">Rezervisano</option>
                <option value="completed">Zavrseno</option>
                <option value="cancelled">Otkazano</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Opis</label>
            <textarea className="form-control" name="description" rows={2}
              placeholder="Dodatne informacije..."
              value={form.description} onChange={handleChange} />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Otkazi</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Cuvanje...' : activity ? 'Sacuvaj' : 'Dodaj aktivnost'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
