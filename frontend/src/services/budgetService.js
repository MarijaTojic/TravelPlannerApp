import api from './apiService';

const budgetService = {
  async getExpenses(planId) {
    return api.budgetGet(`/api/travel-plans/${planId}/expenses`);
  },

  async createExpense(planId, data) {
    return api.budgetPost(`/api/travel-plans/${planId}/expenses`, data);
  },

  async updateExpense(planId, expenseId, data) {
    return api.budgetPut(`/api/travel-plans/${planId}/expenses/${expenseId}`, data);
  },

  async deleteExpense(planId, expenseId) {
    return api.budgetDelete(`/api/travel-plans/${planId}/expenses/${expenseId}`);
  },

  async getBudgetSummary(planId) {
    return api.budgetGet(`/api/travel-plans/${planId}/budget-summary`);
  },
};

export default budgetService;
