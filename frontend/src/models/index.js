// =====================
// AUTH MODELS
// =====================

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} role - 'user' | 'admin'
 */

/**
 * @typedef {Object} LoginRequest
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} RegisterRequest
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} AuthResponse
 * @property {string} token
 * @property {User} user
 */

// =====================
// TRAVEL PLAN MODELS
// =====================

/**
 * @typedef {Object} TravelPlan
 * @property {number} id
 * @property {string} name
 * @property {string} description
 * @property {string} startDate - ISO date string
 * @property {string} endDate - ISO date string
 * @property {number} budget
 * @property {string} notes
 * @property {string} status - 'planning' | 'active' | 'completed'
 * @property {number} userId
 * @property {Destination[]} destinations
 */

/**
 * @typedef {Object} CreateTravelPlanRequest
 * @property {string} name
 * @property {string} description
 * @property {string} startDate
 * @property {string} endDate
 * @property {number} budget
 * @property {string} notes
 */

// =====================
// DESTINATION MODELS
// =====================

/**
 * @typedef {Object} Destination
 * @property {number} id
 * @property {number} travelPlanId
 * @property {string} name
 * @property {string} location
 * @property {string} arrivalDate
 * @property {string} departureDate
 * @property {string} description
 * @property {string} notes
 */

/**
 * @typedef {Object} CreateDestinationRequest
 * @property {number} travelPlanId
 * @property {string} name
 * @property {string} location
 * @property {string} arrivalDate
 * @property {string} departureDate
 * @property {string} description
 * @property {string} notes
 */

// =====================
// ACTIVITY MODELS
// =====================

/**
 * @typedef {Object} Activity
 * @property {number} id
 * @property {number} travelPlanId
 * @property {number|null} destinationId
 * @property {string} name
 * @property {string} date
 * @property {string} time
 * @property {string} location
 * @property {string} description
 * @property {number} estimatedCost
 * @property {string} status - 'planned' | 'reserved' | 'completed' | 'cancelled'
 */

/**
 * @typedef {Object} CreateActivityRequest
 * @property {number} travelPlanId
 * @property {number|null} destinationId
 * @property {string} name
 * @property {string} date
 * @property {string} time
 * @property {string} location
 * @property {string} description
 * @property {number} estimatedCost
 * @property {string} status
 */

// =====================
// EXPENSE MODELS
// =====================

/**
 * @typedef {Object} Expense
 * @property {number} id
 * @property {number} travelPlanId
 * @property {string} name
 * @property {string} category - 'transport' | 'accommodation' | 'food' | 'tickets' | 'shopping' | 'other'
 * @property {number} amount
 * @property {string} date
 * @property {string} description
 */

/**
 * @typedef {Object} BudgetSummary
 * @property {number} totalBudget
 * @property {number} totalExpenses
 * @property {number} remainingBudget
 * @property {Object} expensesByCategory
 */

// =====================
// CHECKLIST MODELS
// =====================

/**
 * @typedef {Object} ChecklistItem
 * @property {number} id
 * @property {number} travelPlanId
 * @property {string} name
 * @property {boolean} isCompleted
 * @property {string} category - 'documents' | 'clothing' | 'electronics' | 'health' | 'other'
 */

// =====================
// SHARING MODELS
// =====================

/**
 * @typedef {Object} ShareLink
 * @property {string} token
 * @property {string} accessType - 'view' | 'edit'
 * @property {string} qrCodeUrl
 * @property {string} shareUrl
 */

export const ACTIVITY_STATUS = {
  PLANNED: 'planned',
  RESERVED: 'reserved',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const EXPENSE_CATEGORIES = [
  { value: 'transport', label: 'Prevoz' },
  { value: 'accommodation', label: 'Smještaj' },
  { value: 'food', label: 'Hrana' },
  { value: 'tickets', label: 'Ulaznice' },
  { value: 'shopping', label: 'Kupovina' },
  { value: 'other', label: 'Ostalo' },
];

export const CHECKLIST_CATEGORIES = [
  { value: 'documents', label: 'Dokumenti' },
  { value: 'clothing', label: 'Garderoba' },
  { value: 'electronics', label: 'Elektronika' },
  { value: 'health', label: 'Zdravlje' },
  { value: 'other', label: 'Ostalo' },
];

export const PLAN_STATUS = {
  PLANNING: 'planning',
  ACTIVE: 'active',
  COMPLETED: 'completed',
};