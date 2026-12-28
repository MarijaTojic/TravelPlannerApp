import api from './apiService';

const travelPlanService = {
  async getAll() {
    return api.travelGet('/api/travel-plans');
  },

  async getById(id) {
    return api.travelGet(`/api/travel-plans/${id}`);
  },

  async create(planData) {
    return api.travelPost('/api/travel-plans', planData);
  },

  async update(id, planData) {
    return api.travelPut(`/api/travel-plans/${id}`, planData);
  },

  async delete(id) {
    return api.travelDelete(`/api/travel-plans/${id}`);
  },

  // Destinations
  async getDestinations(planId) {
    return api.travelGet(`/api/travel-plans/${planId}/destinations`);
  },

  async createDestination(planId, data) {
    return api.travelPost(`/api/travel-plans/${planId}/destinations`, data);
  },

  async updateDestination(planId, destinationId, data) {
    return api.travelPut(`/api/travel-plans/${planId}/destinations/${destinationId}`, data);
  },

  async deleteDestination(planId, destinationId) {
    return api.travelDelete(`/api/travel-plans/${planId}/destinations/${destinationId}`);
  },

  // Activities
  async getActivities(planId) {
    return api.travelGet(`/api/travel-plans/${planId}/activities`);
  },

  async createActivity(planId, data) {
    return api.travelPost(`/api/travel-plans/${planId}/activities`, data);
  },

  async updateActivity(planId, activityId, data) {
    return api.travelPut(`/api/travel-plans/${planId}/activities/${activityId}`, data);
  },

  async deleteActivity(planId, activityId) {
    return api.travelDelete(`/api/travel-plans/${planId}/activities/${activityId}`);
  },

  // Checklist
  async getChecklist(planId) {
    return api.travelGet(`/api/travel-plans/${planId}/checklist`);
  },

  async createChecklistItem(planId, data) {
    return api.travelPost(`/api/travel-plans/${planId}/checklist`, data);
  },

  async updateChecklistItem(planId, itemId, data) {
    return api.travelPut(`/api/travel-plans/${planId}/checklist/${itemId}`, data);
  },

  async deleteChecklistItem(planId, itemId) {
    return api.travelDelete(`/api/travel-plans/${planId}/checklist/${itemId}`);
  },

  // Sharing
  async generateShareLink(planId, accessType) {
    return api.travelPost(`/api/travel-plans/${planId}/share`, { accessType });
  },

  async getSharedPlan(token) {
    return api.travelGet(`/api/shared-plans/${token}`);
  },

  async updateActivityShared(planId, activityId, data, token) {
    return api.travelPut(`/api/shared-plans/${token}/activities/${activityId}`, data);
  }
};

export default travelPlanService;
