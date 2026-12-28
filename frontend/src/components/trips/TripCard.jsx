import './TripCard.css';

const STATUS_COLORS = {
  planning: 'badge-gold',
  active: 'badge-teal',
  completed: 'badge-gray',
};

const STATUS_LABELS = {
  planning: 'Planiranje',
  active: 'Aktivno',
  completed: 'Završeno',
};

const COVER_EMOJIS = ['🏖️', '🏔️', '🗼', '🏛️', '🌴', '🗺️', '🌊', '🏕️'];

export default function TripCard({ plan, onOpen, onDelete }) {
  const emoji = COVER_EMOJIS[plan.id % COVER_EMOJIS.length];
  const start = new Date(plan.startDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'short', year: 'numeric' });
  const end = new Date(plan.endDate).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'short', year: 'numeric' });
  const days = Math.ceil((new Date(plan.endDate) - new Date(plan.startDate)) / (1000 * 60 * 60 * 24));

  return (
    <div className="trip-card" onClick={onOpen}>
      <div className="trip-card-cover">
        <span className="trip-card-emoji">{emoji}</span>
        <span className={`badge ${STATUS_COLORS[plan.status] || 'badge-gray'}`}>
          {STATUS_LABELS[plan.status] || plan.status}
        </span>
      </div>
      <div className="trip-card-body">
        <h3 className="trip-card-name">{plan.name}</h3>
        {plan.description && <p className="trip-card-desc">{plan.description}</p>}
        <div className="trip-card-meta">
          <span>📅 {start} – {end}</span>
          <span>🕐 {days} dana</span>
        </div>
        <div className="trip-card-footer">
          <span className="trip-card-budget">💰 {plan.budget?.toLocaleString()} KM</span>
          <button
            className="btn btn-ghost btn-sm trip-card-delete"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}