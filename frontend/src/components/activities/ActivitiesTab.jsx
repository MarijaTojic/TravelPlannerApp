import { useEffect, useState } from 'react';
import { useTravelPlan } from '../../context/TravelPlanContext';
import ActivityFormModal from './ActivityFormModal';
import './ActivitiesTab.css';

const STATUS_LABELS = { planned: 'Planirano', reserved: 'Rezervisano', completed: 'Završeno', cancelled: 'Otkazano' };
const STATUS_COLORS = { planned: 'badge-gold', reserved: 'badge-teal', completed: 'badge-success', cancelled: 'badge-coral' };

function getDatesInRange(start, end) {
  const dates = [];
  const cur = new Date(start);
  const last = new Date(end);
  while (cur <= last) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

export default function ActivitiesTab({ planId, plan }) {
  const { activities, fetchActivities, createActivity, updateActivity, deleteActivity } = useTravelPlan();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => { fetchActivities(planId); }, [planId]);

  const dates = getDatesInRange(plan.startDate, plan.endDate);

  const activitiesByDate = dates.reduce((acc, date) => {
    acc[date] = activities.filter(a => a.date?.slice(0, 10) === date);
    return acc;
  }, {});

  const handleCreate = async (data) => {
    await createActivity(planId, data);
    setShowForm(false);
    setSelectedDate(null);
  };

  const handleUpdate = async (data) => {
    await updateActivity(planId, editItem.id, data);
    setEditItem(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Obrisati aktivnost?')) deleteActivity(planId, id);
  };

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Raspored aktivnosti</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Dodaj aktivnost</button>
      </div>

      {dates.length === 0 ? (
        <div className="empty-state"><p>Podesite datume putovanja da vidite raspored</p></div>
      ) : (
        <div className="calendar-list">
          {dates.map(date => {
            const dayActivities = activitiesByDate[date] || [];
            const dateLabel = new Date(date).toLocaleDateString('sr-Latn', { weekday: 'long', day: 'numeric', month: 'long' });
            return (
              <div key={date} className="calendar-day">
                <div className="calendar-day-header">
                  <div className="calendar-day-info">
                    <span className="calendar-day-name">{dateLabel}</span>
                    <span className="calendar-day-count">{dayActivities.length} aktivnosti</span>
                  </div>
                  <button className="btn btn-ghost btn-sm"
                    onClick={() => { setSelectedDate(date); setShowForm(true); }}>
                    +
                  </button>
                </div>

                {dayActivities.length === 0 ? (
                  <p className="calendar-empty">Nema aktivnosti za ovaj dan</p>
                ) : (
                  <div className="activity-list">
                    {dayActivities.sort((a, b) => (a.time || '').localeCompare(b.time || '')).map(act => (
                      <div key={act.id} className="activity-item">
                        <div className="activity-time">{act.time || '--:--'}</div>
                        <div className="activity-body">
                          <div className="activity-header">
                            <span className="activity-name">{act.name}</span>
                            <span className={`badge ${STATUS_COLORS[act.status]}`}>{STATUS_LABELS[act.status]}</span>
                          </div>
                          {act.location && <span className="activity-location">📍 {act.location}</span>}
                          {act.estimatedCost > 0 && <span className="activity-cost">💰 {act.estimatedCost} KM</span>}
                          {act.description && <p className="activity-desc">{act.description}</p>}
                        </div>
                        <div className="activity-actions">
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditItem(act)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(act.id)}>🗑️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(showForm || editItem) && (
        <ActivityFormModal
          activity={editItem}
          defaultDate={selectedDate}
          planStartDate={plan.startDate}
          planEndDate={plan.endDate}
          onSubmit={editItem ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditItem(null); setSelectedDate(null); }}
        />
      )}
    </div>
  );
}