const USER_SERVICE_URL = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:5001';
const TRAVEL_SERVICE_URL = import.meta.env.VITE_TRAVEL_SERVICE_URL || 'http://localhost:5002';
const BUDGET_SERVICE_URL = import.meta.env.VITE_BUDGET_SERVICE_URL || 'http://localhost:5003';

class ApiService {
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async request(baseUrl, path, options = {}) {
    const url = `${baseUrl}${path}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options,
    };

    const response = await fetch(url, config);

    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Greška na serveru' }));
      throw new Error(error.message || `HTTP greška: ${response.status}`);
    }

    if (response.status === 204) return null;
    return response.json();
  }

  // UserService
  userGet(path) { return this.request(USER_SERVICE_URL, path, { method: 'GET' }); }
  userPost(path, body) { return this.request(USER_SERVICE_URL, path, { method: 'POST', body: JSON.stringify(body) }); }
  userDelete(path) { return this.request(USER_SERVICE_URL, path, { method: 'DELETE' }); }

  // TravelPlanService
  travelGet(path) { return this.request(TRAVEL_SERVICE_URL, path, { method: 'GET' }); }
  travelPost(path, body) { return this.request(TRAVEL_SERVICE_URL, path, { method: 'POST', body: JSON.stringify(body) }); }
  travelPut(path, body) { return this.request(TRAVEL_SERVICE_URL, path, { method: 'PUT', body: JSON.stringify(body) }); }
  travelDelete(path) { return this.request(TRAVEL_SERVICE_URL, path, { method: 'DELETE' }); }

  // BudgetService
  budgetGet(path) { return this.request(BUDGET_SERVICE_URL, path, { method: 'GET' }); }
  budgetPost(path, body) { return this.request(BUDGET_SERVICE_URL, path, { method: 'POST', body: JSON.stringify(body) }); }
  budgetPut(path, body) { return this.request(BUDGET_SERVICE_URL, path, { method: 'PUT', body: JSON.stringify(body) }); }
  budgetDelete(path) { return this.request(BUDGET_SERVICE_URL, path, { method: 'DELETE' }); }
}

export default new ApiService();
