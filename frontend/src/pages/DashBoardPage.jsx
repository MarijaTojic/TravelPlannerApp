import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTravelPlan } from '../context/TravelPlanContext';
import TripCard from '../components/trips/TripCard';
import TripFormModal from '../components/trips/TripFormModal';
import './DashboardPage.css';

export default function DashboardPage() {
  const { plans, loading, error, fetchPlans, createPlan, deletePlan } = useTravelPlan();
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

useEffect(() => {
  fetchPlans();
}, [fetchPlans]);

const handleCreate = async (data) => {
  const plan = await createPlan(data);
  setShowForm(false);
  navigate(`/trips/${plan.id}`);
};

  const handleDelete = async (id) => {
    if (window.confirm('Obrisati plan putovanja? Ova akcija se ne može poništiti.')) {
      await deletePlan(id);
    }
  };

const upcoming = plans.filter(p =>
  p.startDate && new Date(p.startDate) >= new Date()
);

const past = plans.filter(p =>
  p.startDate && new Date(p.startDate) < new Date()
);
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Moja putovanja</h1>
          <p className="dashboard-sub">{plans.length} planova putovanja</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Novo putovanje
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="dashboard-loading">
          <div className="spinner" style={{ borderTopColor: 'var(--teal)' }} />
        </div>
      ) : plans.length === 0 ? (
        <div className="dashboard-empty">
          <div className="empty-state-icon">🌍</div>
          <h3>Još nema planova putovanja</h3>
          <p>Kreirajte vaše prvo putovanje i počnite planirati avanturu!</p>
          <button className="btn btn-primary mt-4" onClick={() => setShowForm(true)}>
            Kreirajte putovanje
          </button>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="dashboard-section">
              <h2 className="dashboard-section-title">📅 Predstojeća putovanja</h2>
              <div className="trips-grid">
                {upcoming.map(plan => (
                  <TripCard
                    key={plan.id}
                    plan={plan}
                    onOpen={() => navigate(`/trips/${plan.id}`)}
                    onDelete={() => handleDelete(plan.id)}
                  />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section className="dashboard-section">
              <h2 className="dashboard-section-title">🕐 Prošla putovanja</h2>
              <div className="trips-grid">
                {past.map(plan => (
                  <TripCard
                    key={plan.id}
                    plan={plan}
                    onOpen={() => navigate(`/trips/${plan.id}`)}
                    onDelete={() => handleDelete(plan.id)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {showForm && (
        <TripFormModal onSubmit={handleCreate} onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}