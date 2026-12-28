import { useEffect, useState } from 'react';
import { useTravelPlan } from '../../context/TravelPlanContext';
import DestinationFormModal from './DestinationFormModal';
import './DestinationsTab.css';

export default function DestinationsTab({ planId }) {
  const { destinations, fetchDestinations, createDestination, updateDestination, deleteDestination } = useTravelPlan();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => { fetchDestinations(planId); }, [planId]);

  const handleCreate = async (data) => {
    await createDestination(planId, data);
    setShowForm(false);
  };

  const handleUpdate = async (data) => {
    await updateDestination(planId, editItem.id, data);
    setEditItem(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Obrisati destinaciju?')) {
      await deleteDestination(planId, id);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Destinacije</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Dodaj destinaciju</button>
      </div>

      {destinations.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🗺️</div>
          <h3 style={{ color: 'var(--gray-600)', fontFamily: 'var(--font-display)' }}>Nema destinacija</h3>
          <p>Dodajte mjesta koja planirate posjetiti</p>
        </div>
      ) : (
        <div className="destinations-list">
          {destinations.map((dest, i) => (
            <div key={dest.id} className="destination-card">
              <div className="destination-number">{i + 1}</div>
              <div className="destination-body">
                <div className="destination-header">
                  <h3 className="destination-name">{dest.name}</h3>
                  <div className="destination-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditItem(dest)}>✏️</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(dest.id)}>🗑️</button>
                  </div>
                </div>
                {dest.location && <p className="destination-location">📍 {dest.location}</p>}
                <div className="destination-dates">
                  <span>🛬 {new Date(dest.arrivalDate).toLocaleDateString('sr-Latn')}</span>
                  <span>🛫 {new Date(dest.departureDate).toLocaleDateString('sr-Latn')}</span>
                  <span>
                    {Math.ceil((new Date(dest.departureDate) - new Date(dest.arrivalDate)) / (1000*60*60*24))} noći
                  </span>
                </div>
                {dest.description && <p className="destination-desc">{dest.description}</p>}
                {dest.notes && <p className="destination-notes">📝 {dest.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {(showForm || editItem) && (
        <DestinationFormModal
          destination={editItem}
          onSubmit={editItem ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditItem(null); }}
        />
      )}
    </div>
  );
}