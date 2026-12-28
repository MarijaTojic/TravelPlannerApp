import api from './apiService';

const authService = {
  async login(email, password) {
    const data = await api.userPost('/api/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    return data;
  },

  async register(firstName, lastName, email, password) {
    return api.userPost('/api/auth/register', { firstName, lastName, email, password });
  },

  logout() {
    localStorage.removeItem('token');
  },

  async getProfile() {
    return api.userGet('/api/auth/profile');
  },

  async getAllUsers() {
    return api.userGet('/api/auth/users');
  },

  async deleteUser(userId) {
    return api.userDelete(`/api/auth/users/${userId}`);
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  getToken() {
    return localStorage.getItem('token');
  },
};

export default authService;
