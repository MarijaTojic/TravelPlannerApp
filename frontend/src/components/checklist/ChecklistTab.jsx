import { useEffect, useState } from 'react';
import { useTravelPlan } from '../../context/TravelPlanContext';
import { CHECKLIST_CATEGORIES } from '../../models/index';
import './ChecklistTab.css';

const DEFAULT_ITEMS = [
  { name: 'Pasoš / lična karta', category: 'documents' },
  { name: 'Karta (avionska/busna/vozna)', category: 'documents' },
  { name: 'Rezervacija smještaja', category: 'documents' },
  { name: 'Putno osiguranje', category: 'documents' },
  { name: 'Punjač za telefon', category: 'electronics' },
  { name: 'Adapter za struju', category: 'electronics' },
  { name: 'Slušalice', category: 'electronics' },
  { name: 'Garderoba za 1. dan', category: 'clothing' },
  { name: 'Lijekovi / apoteka', category: 'health' },
];

export default function ChecklistTab({ planId }) {
  const { checklist, fetchChecklist, createChecklistItem, updateChecklistItem, deleteChecklistItem } = useTravelPlan();
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('other');
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchChecklist(planId); }, [planId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    await createChecklistItem(planId, { name: newItemName.trim(), category: newItemCategory, isCompleted: false });
    setNewItemName('');
  };

  const handleToggle = async (item) => {
    await updateChecklistItem(planId, item.id, { ...item, isCompleted: !item.isCompleted });
  };

  const handleDelete = async (id) => {
    await deleteChecklistItem(planId, id);
  };

  const handleAddDefaults = async () => {
    const existing = checklist.map(i => i.name.toLowerCase());
    const toAdd = DEFAULT_ITEMS.filter(d => !existing.includes(d.name.toLowerCase()));
    for (const item of toAdd) {
      await createChecklistItem(planId, { ...item, isCompleted: false });
    }
  };

  const filtered = filter === 'all' ? checklist
    : filter === 'done' ? checklist.filter(i => i.isCompleted)
    : checklist.filter(i => !i.isCompleted);

  const byCategory = CHECKLIST_CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter(i => i.category === cat.value);
    if (items.length) acc[cat.value] = { label: cat.label, items };
    return acc;
  }, {});
  const uncategorized = filtered.filter(i => !CHECKLIST_CATEGORIES.find(c => c.value === i.category));
  if (uncategorized.length) byCategory['other'] = { label: 'Ostalo', items: uncategorized };

  const total = checklist.length;
  const done = checklist.filter(i => i.isCompleted).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <div className="section-header">
        <h2 className="section-title">Packing lista</h2>
        {checklist.length === 0 && (
          <button className="btn btn-outline btn-sm" onClick={handleAddDefaults}>
            ✨ Dodaj preporučene stavke
          </button>
        )}
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="checklist-progress">
          <div className="checklist-progress-text">
            <span>{done} / {total} stavki završeno</span>
            <span className="font-bold" style={{ color: 'var(--teal)' }}>{pct}%</span>
          </div>
          <div className="budget-progress-bar">
            <div className="budget-progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--success)' : 'var(--teal)' }} />
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="checklist-filter">
        {['all', 'todo', 'done'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'Sve' : f === 'done' ? '✅ Završeno' : '⬜ Nezavršeno'}
          </button>
        ))}
      </div>

      {/* Add item form */}
      <form className="checklist-add-form" onSubmit={handleAdd}>
        <select className="form-control" style={{ width: 160 }}
          value={newItemCategory} onChange={e => setNewItemCategory(e.target.value)}>
          {CHECKLIST_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <input className="form-control" style={{ flex: 1 }}
          placeholder="Dodajte stavku..."
          value={newItemName} onChange={e => setNewItemName(e.target.value)} />
        <button type="submit" className="btn btn-primary" disabled={!newItemName.trim()}>Dodaj</button>
      </form>

      {/* Checklist by category */}
      {Object.keys(byCategory).length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <p>{filter === 'done' ? 'Nema završenih stavki' : filter === 'todo' ? 'Sve stavke su završene! 🎉' : 'Lista je prazna'}</p>
        </div>
      ) : (
        Object.entries(byCategory).map(([key, { label, items }]) => (
          <div key={key} className="checklist-group">
            <div className="checklist-group-label">{label}</div>
            {items.map(item => (
              <div key={item.id} className={`checklist-item ${item.isCompleted ? 'completed' : ''}`}>
                <button className="checklist-checkbox" onClick={() => handleToggle(item)}>
                  {item.isCompleted ? '✅' : '⬜'}
                </button>
                <span className="checklist-name">{item.name}</span>
                <button className="btn btn-ghost btn-sm checklist-delete" onClick={() => handleDelete(item.id)}>🗑️</button>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}