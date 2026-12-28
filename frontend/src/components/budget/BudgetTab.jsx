import { useEffect, useState } from 'react';
import { useTravelPlan } from '../../context/TravelPlanContext';
import { EXPENSE_CATEGORIES } from '../../models/index';
import ExpenseFormModal from './ExpenseFormModal';
import './BudgetTab.css';

export default function BudgetTab({ planId, totalBudget }) {
  const { expenses, fetchExpenses, createExpense, updateExpense, deleteExpense } = useTravelPlan();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => { fetchExpenses(planId); }, [planId]);

  const handleCreate = async (data) => {
    await createExpense(planId, data);
    setShowForm(false);
  };

  const handleUpdate = async (data) => {
    await updateExpense(planId, editItem.id, data);
    setEditItem(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Obrisati trosak?')) {
      await deleteExpense(planId, id);
    }
  };

  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const remaining = totalBudget - totalSpent;
  const pct = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  const byCategory = EXPENSE_CATEGORIES.reduce((acc, cat) => {
    const total = expenses.filter(e => e.category === cat.value).reduce((s, e) => s + e.amount, 0);
    if (total > 0) acc[cat.value] = { label: cat.label, total };
    return acc;
  }, {});

  return (
    <div>
      <div className="budget-summary">
        <div className="budget-card budget-card-total">
          <span className="budget-card-label">Ukupan budzet</span>
          <span className="budget-card-value">{totalBudget?.toLocaleString()} KM</span>
        </div>
        <div className="budget-card budget-card-spent">
          <span className="budget-card-label">Potroseno</span>
          <span className="budget-card-value">{totalSpent.toLocaleString()} KM</span>
        </div>
        <div className={`budget-card ${remaining >= 0 ? 'budget-card-remaining' : 'budget-card-over'}`}>
          <span className="budget-card-label">{remaining >= 0 ? 'Preostalo' : 'Prekoracenje'}</span>
          <span className="budget-card-value">{Math.abs(remaining).toLocaleString()} KM</span>
        </div>
      </div>

      <div className="budget-progress-wrap">
        <div className="budget-progress-bar">
          <div className={`budget-progress-fill ${pct > 90 ? 'danger' : pct > 70 ? 'warning' : ''}`}
            style={{ width: `${pct}%` }} />
        </div>
        <span className="budget-progress-label">{pct.toFixed(1)}% budzeta iskorisceno</span>
      </div>

      {Object.keys(byCategory).length > 0 && (
        <div className="budget-categories">
          {Object.entries(byCategory).map(([key, val]) => (
            <div key={key} className="budget-category-item">
              <span>{val.label}</span>
              <div className="budget-category-bar-wrap">
                <div className="budget-category-bar"
                  style={{ width: `${(val.total / totalSpent) * 100}%` }} />
              </div>
              <span className="budget-category-amount">{val.total.toLocaleString()} KM</span>
            </div>
          ))}
        </div>
      )}

      <div className="section-header" style={{ marginTop: 28 }}>
        <h2 className="section-title">Troskovi</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Dodaj trosak</button>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💸</div>
          <p>Nema evidentiranih troskova</p>
        </div>
      ) : (
        <div className="expense-list">
          {expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map(exp => {
            const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category);
            return (
              <div key={exp.id} className="expense-item">
                <div className="expense-left">
                  <span className="badge badge-gray">{cat?.label || exp.category}</span>
                  <div>
                    <div className="expense-name">{exp.name}</div>
                    <div className="expense-date">
                      {new Date(exp.date).toLocaleDateString('sr-Latn')}
                    </div>
                    {exp.description && <div className="expense-desc">{exp.description}</div>}
                  </div>
                </div>
                <div className="expense-right">
                  <span className="expense-amount">{exp.amount?.toLocaleString()} KM</span>
                  <div className="flex gap-2">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditItem(exp)}>✏️</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(exp.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(showForm || editItem) && (
        <ExpenseFormModal
          expense={editItem}
          onSubmit={editItem ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditItem(null); }}
        />
      )}
    </div>
  );
}