import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTravelPlan } from '../context/TravelPlanContext';
import TripFormModal from '../components/trips/TripFormModal';
import DestinationsTab from '../components/destinations/DestinationsTab';
import ActivitiesTab from '../components/activities/ActivitiesTab';
import MapTab from '../components/activities/MapTab';
import BudgetTab from '../components/budget/BudgetTab';
import ChecklistTab from '../components/checklist/ChecklistTab';
import SharedModal from '../components/shared/SharedModal';
import './TripDetailPage.css';

const TABS = [
  { id: 'overview', label: 'Pregled' },
  { id: 'destinations', label: 'Destinacije' },
  { id: 'activities', label: 'Aktivnosti' },
  { id: 'map', label: 'Mapa' },
  { id: 'budget', label: 'Budzet' },
  { id: 'checklist', label: 'Packing lista' },
];

export default function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentPlan, loading, error, fetchPlan, updatePlan, deletePlan } = useTravelPlan();
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSharedModal, setShowSharedModal] = useState(false);

  useEffect(() => { fetchPlan(id); }, [id]);

  const handleUpdate = async (data) => {
    await updatePlan(id, data);
    setShowEditModal(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Obrisati ovo putovanje?')) {
      await deletePlan(id);
      navigate('/dashboard');
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="spinner" style={{ borderTopColor: 'var(--teal)' }} /></div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!currentPlan) return null;

  const start = new Date(currentPlan.startDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'long', year: 'numeric' });
  const end = new Date(currentPlan.endDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'long', year: 'numeric' });
  const days = Math.ceil((new Date(currentPlan.endDate) - new Date(currentPlan.startDate)) / (1000 * 60 * 60 * 24));

  return (
    <div className="trip-detail">
      <div className="trip-hero">
        <div className="trip-hero-content">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}
            style={{ color: 'rgba(255,255,255,.7)', marginBottom: 12 }}>
            nazad
          </button>
          <h1 className="trip-hero-title">{currentPlan.name}</h1>
          {currentPlan.description && <p className="trip-hero-desc">{currentPlan.description}</p>}
          <div className="trip-hero-meta">
            <span>{start} - {end}</span>
            <span>{days} dana</span>
            <span>Budzet: {currentPlan.budget?.toLocaleString()} KM</span>
          </div>
        </div>
        <div className="trip-hero-actions">
          <button className="btn btn-outline"
            style={{ borderColor: 'rgba(255,255,255,.5)', color: 'white' }}
            onClick={() => setShowSharedModal(true)}>
            Podijeli
          </button>
          <button className="btn btn-outline"
            style={{ borderColor: 'rgba(255,255,255,.5)', color: 'white' }}
            onClick={() => setShowEditModal(true)}>
            Uredi
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Obrisi</button>
        </div>
      </div>

      <div className="tabs">
        {TABS.map(tab => (
          <button key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="trip-overview">
          <div className="grid-2">
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Osnovni podaci</h3>
              <div className="overview-row"><span>Naziv</span><strong>{currentPlan.name}</strong></div>
              <div className="overview-row"><span>Pocetak</span><strong>{start}</strong></div>
              <div className="overview-row"><span>Kraj</span><strong>{end}</strong></div>
              <div className="overview-row"><span>Trajanje</span><strong>{days} dana</strong></div>
              <div className="overview-row"><span>Budzet</span><strong>{currentPlan.budget?.toLocaleString()} KM</strong></div>
            </div>
            {currentPlan.notes && (
              <div className="card">
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>Napomene</h3>
                <p style={{ color: 'var(--gray-600)', fontSize: 14, lineHeight: 1.7 }}>{currentPlan.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}
      {activeTab === 'destinations' && <DestinationsTab planId={Number(id)} />}
      {activeTab === 'activities' && <ActivitiesTab planId={Number(id)} plan={currentPlan} />}
      {activeTab === 'map' && <MapTab planId={Number(id)} />}
      {activeTab === 'budget' && <BudgetTab planId={Number(id)} totalBudget={currentPlan.budget} />}
      {activeTab === 'checklist' && <ChecklistTab planId={Number(id)} />}

      {showEditModal && (
        <TripFormModal plan={currentPlan} onSubmit={handleUpdate} onClose={() => setShowEditModal(false)} />
      )}
      {showSharedModal && (
        <SharedModal planId={Number(id)} onClose={() => setShowSharedModal(false)} />
      )}
    </div>
  );
}
