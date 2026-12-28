import { createContext, useContext, useReducer, useCallback } from 'react';
import travelPlanService from '../services/travelPlanService';
import budgetService from '../services/budgetService';

const TravelPlanContext = createContext();

const initialState = {
  plans: [],
  currentPlan: null,
  destinations: [],
  activities: [],
  expenses: [],
  checklist: [],
  budgetSummary: null,
  loading: false,
  error: null,
};

function travelPlanReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };

    // Plans
    case 'SET_PLANS':
      return { ...state, plans: action.payload, loading: false, error: null };
    case 'SET_CURRENT_PLAN':
      return { ...state, currentPlan: action.payload, loading: false, error: null };
    case 'ADD_PLAN':
      return { ...state, plans: [...state.plans, action.payload] };
    case 'UPDATE_PLAN':
      return {
        ...state,
        plans: state.plans.map(p => p.id === action.payload.id ? action.payload : p),
        currentPlan: state.currentPlan?.id === action.payload.id ? action.payload : state.currentPlan,
      };
    case 'DELETE_PLAN':
      return {
        ...state,
        plans: state.plans.filter(p => p.id !== action.payload),
        currentPlan: state.currentPlan?.id === action.payload ? null : state.currentPlan,
      };

    // Destinations
    case 'SET_DESTINATIONS':
      return { ...state, destinations: action.payload };
    case 'ADD_DESTINATION':
      return { ...state, destinations: [...state.destinations, action.payload] };
    case 'UPDATE_DESTINATION':
      return {
        ...state,
        destinations: state.destinations.map(d => d.id === action.payload.id ? action.payload : d)
      };
    case 'DELETE_DESTINATION':
      return {
        ...state,
        destinations: state.destinations.filter(d => d.id !== action.payload)
      };

    // Activities
    case 'SET_ACTIVITIES':
      return { ...state, activities: action.payload };
    case 'ADD_ACTIVITY':
      return { ...state, activities: [...state.activities, action.payload] };
    case 'UPDATE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.map(a => a.id === action.payload.id ? action.payload : a)
      };
    case 'DELETE_ACTIVITY':
      return {
        ...state,
        activities: state.activities.filter(a => a.id !== action.payload)
      };

    // Expenses
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(e => e.id === action.payload.id ? action.payload : e)
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(e => e.id !== action.payload)
      };

    // Checklist
    case 'SET_CHECKLIST':
      return { ...state, checklist: action.payload };
    case 'ADD_CHECKLIST_ITEM':
      return { ...state, checklist: [...state.checklist, action.payload] };
    case 'UPDATE_CHECKLIST_ITEM':
      return {
        ...state,
        checklist: state.checklist.map(i => i.id === action.payload.id ? action.payload : i)
      };
    case 'DELETE_CHECKLIST_ITEM':
      return {
        ...state,
        checklist: state.checklist.filter(i => i.id !== action.payload)
      };

    // Budget
    case 'SET_BUDGET_SUMMARY':
      return { ...state, budgetSummary: action.payload };

    default:
      return state;
  }
}

export function TravelPlanProvider({ children }) {
  const [state, dispatch] = useReducer(travelPlanReducer, initialState);

  // ===================== PLANS =====================
  const fetchPlans = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const plans = await travelPlanService.getAll();
      dispatch({ type: 'SET_PLANS', payload: plans });
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, []);

  const fetchPlan = useCallback(async (id) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const plan = await travelPlanService.getById(id);
      dispatch({ type: 'SET_CURRENT_PLAN', payload: plan });
      return plan;
    } catch (e) {
      dispatch({ type: 'SET_ERROR', payload: e.message });
    }
  }, []);

  const createPlan = async (data) => {
    const plan = await travelPlanService.create(data);
    dispatch({ type: 'ADD_PLAN', payload: plan });
    return plan;
  };

  const updatePlan = async (id, data) => {
    const plan = await travelPlanService.update(id, data);
    dispatch({ type: 'UPDATE_PLAN', payload: plan });
    return plan;
  };

  const deletePlan = async (id) => {
    await travelPlanService.delete(id);
    dispatch({ type: 'DELETE_PLAN', payload: id });
  };

  // ===================== DESTINATIONS =====================
  const fetchDestinations = async (planId) => {
    const data = await travelPlanService.getDestinations(planId);
    dispatch({ type: 'SET_DESTINATIONS', payload: data });
  };

  const createDestination = async (planId, data) => {
    const destination = await travelPlanService.createDestination(planId, data);
    dispatch({ type: 'ADD_DESTINATION', payload: destination });
    return destination;
  };

  const updateDestination = async (planId, id, data) => {
    const destination = await travelPlanService.updateDestination(planId, id, data);
    dispatch({ type: 'UPDATE_DESTINATION', payload: destination });
    return destination;
  };

  const deleteDestination = async (planId, id) => {
    await travelPlanService.deleteDestination(planId, id);
    dispatch({ type: 'DELETE_DESTINATION', payload: id });
  };

  // ===================== ACTIVITIES =====================
  const fetchActivities = async (planId) => {
    const data = await travelPlanService.getActivities(planId);
    dispatch({ type: 'SET_ACTIVITIES', payload: data });
  };

  const createActivity = async (planId, data) => {
    const activity = await travelPlanService.createActivity(planId, data);
    dispatch({ type: 'ADD_ACTIVITY', payload: activity });
    return activity;
  };

  const updateActivity = async (planId, id, data) => {
    const activity = await travelPlanService.updateActivity(planId, id, data);
    dispatch({ type: 'UPDATE_ACTIVITY', payload: activity });
    return activity;
  };

  const deleteActivity = async (planId, id) => {
    await travelPlanService.deleteActivity(planId, id);
    dispatch({ type: 'DELETE_ACTIVITY', payload: id });
  };

  // ===================== EXPENSES =====================
  const fetchExpenses = async (planId) => {
    const data = await budgetService.getExpenses(planId);
    dispatch({ type: 'SET_EXPENSES', payload: data });
  };

  const createExpense = async (planId, data) => {
    const expense = await budgetService.createExpense(planId, data);
    dispatch({ type: 'ADD_EXPENSE', payload: expense });
    return expense;
  };

  const updateExpense = async (planId, id, data) => {
    const expense = await budgetService.updateExpense(planId, id, data);
    dispatch({ type: 'UPDATE_EXPENSE', payload: expense });
    return expense;
  };

  const deleteExpense = async (planId, id) => {
    await budgetService.deleteExpense(planId, id);
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  };

  const fetchBudgetSummary = async (planId) => {
    const data = await budgetService.getBudgetSummary(planId);
    dispatch({ type: 'SET_BUDGET_SUMMARY', payload: data });
  };

  // ===================== CHECKLIST =====================
  const fetchChecklist = async (planId) => {
    const data = await travelPlanService.getChecklist(planId);
    dispatch({ type: 'SET_CHECKLIST', payload: data });
  };

  const createChecklistItem = async (planId, data) => {
    const item = await travelPlanService.createChecklistItem(planId, data);
    dispatch({ type: 'ADD_CHECKLIST_ITEM', payload: item });
    return item;
  };

  const updateChecklistItem = async (planId, id, data) => {
    const item = await travelPlanService.updateChecklistItem(planId, id, data);
    dispatch({ type: 'UPDATE_CHECKLIST_ITEM', payload: item });
    return item;
  };

  const deleteChecklistItem = async (planId, id) => {
    await travelPlanService.deleteChecklistItem(planId, id);
    dispatch({ type: 'DELETE_CHECKLIST_ITEM', payload: id });
  };

  const value = {
    ...state,
    fetchPlans,
    fetchPlan,
    createPlan,
    updatePlan,
    deletePlan,

    fetchDestinations,
    createDestination,
    updateDestination,
    deleteDestination,

    fetchActivities,
    createActivity,
    updateActivity,
    deleteActivity,

    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
    fetchBudgetSummary,

    fetchChecklist,
    createChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
  };

  return (
    <TravelPlanContext.Provider value={value}>
      {children}
    </TravelPlanContext.Provider>
  );
}

export const useTravelPlan = () => {
  const context = useContext(TravelPlanContext);
  if (!context) {
    throw new Error('useTravelPlan must be used within a TravelPlanProvider');
  }
  return context;
};