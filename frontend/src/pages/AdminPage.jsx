import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Zaštita - samo admin može da vidi ovu stranicu
  useEffect(() => {
    if (user?.role !== 'admin') {
      setError('Nemate pristup ovoj stranici.');
    }
  }, [user]);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await authService.getAllUsers();
      setUsers(data);
    } catch (e) {
      setError(e.message || 'Greška pri učitavanju korisnika');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadUsers();
    }
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Da li ste sigurni da želite da obrišete ovog korisnika?')) {
      return;
    }

    try {
      await authService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (e) {
      setError(e.message || 'Greška pri brisanju korisnika');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  if (error && !users.length) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Admin Panel</h1>
          <p className="text-muted">Upravljanje korisnicima sistema</p>
        </div>
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? 'Osvežavanje...' : '🔄 Osveži'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="section-header">
          <h2 className="section-title">Korisnici ({users.length})</h2>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th>Korisnik</th>
                <th>Email</th>
                <th>Uloga</th>
                <th style={{ textAlign: 'right' }}>Akcije</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </div>
                      <span>{user.firstName} {user.lastName}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'badge-teal' : 'badge-gray'}`}>
                      {user.role === 'admin' ? 'Administrator' : 'Korisnik'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {user.role !== 'admin' && (
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(user.id)}
                      >
                        Obriši
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!loading && users.length === 0 && (
          <div className="empty-state">
            <p>Nema korisnika u sistemu.</p>
          </div>
        )}
      </div>
    </div>
  );
}