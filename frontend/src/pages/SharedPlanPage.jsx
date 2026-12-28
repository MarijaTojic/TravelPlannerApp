import { useEffect, useState } from 'react';
import travelPlanService from '../services/travelPlanService';
import budgetService from '../services/budgetService';
import authService from '../services/authService';
import { useParams, Link, useLocation } from 'react-router-dom';

export default function SharedPlanPage() {
  const { token } = useParams();
  const location = useLocation();
  const [plan, setPlan] = useState(null);
  const [accessType, setAccessType] = useState('view');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit states
  const [editActivity, setEditActivity] = useState(null);
  const [editExpense, setEditExpense] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    travelPlanService.getSharedPlan(token)
      .then(data => {
        setPlan(data.plan || data);
        setAccessType(data.accessType || 'view');
      })
      .catch(e => setError(e.message || 'Nevazeci ili istekao link'))
      .finally(() => setLoading(false));
  }, [token]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="spinner" style={{ borderTopColor: '#0a9396' }} />
    </div>
  );

  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontFamily: 'serif', marginBottom: 8 }}>Link nije validan</h2>
        <p style={{ color: '#64748b' }}>{error}</p>
      </div>
    </div>
  );

  const isLoggedIn = authService.isAuthenticated();
  const isEdit = accessType === 'edit' && isLoggedIn;
  const needsLogin = accessType === 'edit' && !isLoggedIn;
  const start = new Date(plan.startDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'long', year: 'numeric' });
  const end = new Date(plan.endDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>

      {/* Header */}
      <div style={{
        background: '#0f1b2d', borderRadius: 20,
        padding: '32px 36px', marginBottom: 28, color: 'white'
      }}>
        <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.08em', color: 'rgba(255,255,255,.5)', marginBottom: 8 }}>
          ✈️ Plan putovanja — {isEdit ? '✏️ Mozete uredjivati' : '👁️ Samo pregled'}
        </div>
        <h1 style={{ fontFamily: 'serif', fontSize: 32, marginBottom: 8 }}>{plan.name}</h1>
        {plan.description && <p style={{ color: 'rgba(255,255,255,.65)', marginBottom: 16 }}>{plan.description}</p>}
        <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'rgba(255,255,255,.75)', flexWrap: 'wrap' }}>
          <span>📅 {start} – {end}</span>
          <span>💰 Budzet: {plan.budget?.toLocaleString()} KM</span>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>{successMsg}</div>
      )}

      {needsLogin && (
        <div className="alert" style={{ marginBottom: 16, background: '#fff7ed', border: '1px solid #fdba74', color: '#9a3412', padding: '12px 16px', borderRadius: 12 }}>
          ✏️ Ovaj link omogućava uređivanje — <Link to="/login" state={{ from: location }} style={{ fontWeight: 600, color: '#9a3412' }}>prijavite se</Link> da biste menjali plan.
        </div>
      )}

      {/* Destinacije */}
      {plan.destinations?.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'serif', marginBottom: 16, fontSize: 20 }}>Destinacije</h2>
          {plan.destinations.map((d, i) => (
            <div key={d.id} style={{
              display: 'flex', gap: 12, padding: '12px 0',
              borderBottom: '1px solid var(--gray-100)'
            }}>
              <div style={{
                width: 28, height: 28, background: '#0f1b2d', color: 'white',
                borderRadius: '50%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0
              }}>{i + 1}</div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f1b2d' }}>{d.name}</div>
                {d.location && <div style={{ fontSize: 13, color: '#94a3b8' }}>📍 {d.location}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Aktivnosti */}
      {plan.activities?.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'serif', marginBottom: 16, fontSize: 20 }}>Aktivnosti</h2>
          {plan.activities.sort((a, b) => a.date?.localeCompare(b.date)).map(act => (
            <div key={act.id} style={{
              display: 'flex', gap: 12, padding: '12px 0',
              borderBottom: '1px solid var(--gray-100)', fontSize: 14,
              alignItems: 'center'
            }}>
              <span style={{ color: '#0a9396', fontWeight: 600, minWidth: 80, fontSize: 12 }}>
                {new Date(act.date).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'short' })}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{act.name}</div>
                {act.location && <div style={{ fontSize: 12, color: '#94a3b8' }}>📍 {act.location}</div>}
              </div>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>{act.time || ''}</span>

              {isEdit && (
                <button className="btn btn-ghost btn-sm"
                  onClick={() => setEditActivity(act)}>
                  ✏️
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Napomene */}
      {plan.notes && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'serif', marginBottom: 12, fontSize: 20 }}>Napomene</h2>
          <p style={{ color: '#475569', fontSize: 14, lineHeight: 1.7 }}>{plan.notes}</p>
        </div>
      )}

      {/* EDIT modal za aktivnost */}
      {editActivity && (
        <div className="modal-overlay" onClick={() => setEditActivity(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Uredi aktivnost</h2>
              <button className="modal-close" onClick={() => setEditActivity(null)}>X</button>
            </div>
            <SharedActivityForm
              activity={editActivity}
              token={token}
              onSave={(updated) => {
                setPlan(p => ({
                  ...p,
                  activities: p.activities.map(a => a.id === updated.id ? updated : a)
                }));
                setEditActivity(null);
                showSuccess('Aktivnost je uspjesno azurirana');
              }}
              onCancel={() => setEditActivity(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SharedActivityForm({ activity, token, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: activity.name || '',
    time: activity.time || '',
    location: activity.location || '',
    description: activity.description || '',
    status: activity.status || 'planned',
    estimatedCost: activity.estimatedCost || 0,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
  setSaving(true);
  try {
    const updated = await travelPlanService.updateActivityShared(
      activity.travelPlanId, activity.id, form, token
    );
    onSave(updated || { ...activity, ...form });
  } catch (e) {
    alert(e.message || 'Izmena nije uspela. Link je možda istekao ili nema dozvolu za uređivanje.');
  } finally {
    setSaving(false);
  }
};

  return (
    <>
      <div className="form-group">
        <label className="form-label">Naziv</label>
        <input className="form-control" value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
      </div>
      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Vrijeme</label>
          <input className="form-control" type="time" value={form.time}
            onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={form.status}
            onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="planned">Planirano</option>
            <option value="reserved">Rezervisano</option>
            <option value="completed">Zavrseno</option>
            <option value="cancelled">Otkazano</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Lokacija</label>
        <input className="form-control" value={form.location}
          onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
      </div>
      <div className="form-group">
        <label className="form-label">Opis</label>
        <textarea className="form-control" rows={2} value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="modal-footer">
        <button className="btn btn-ghost" onClick={onCancel}>Otkazi</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Cuvanje...' : 'Sacuvaj'}
        </button>
      </div>
    </>
  );
}