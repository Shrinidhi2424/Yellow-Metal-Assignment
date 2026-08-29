import axios from 'axios';

/**
 * Axios client instance configured for the Yellow Metal Backend API.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to normalize errors and responses
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.data) {
      // Backend returned standard error JSON
      return Promise.reject(error.response.data.error || error.response.data);
    }
    // Network or timeout errors
    return Promise.reject({
      code: 'NETWORK_ERROR',
      message: error.message || 'Unable to connect to the loan server. Please check your connection.',
    });
  }
);

/**
 * Fetch available loan schemes from the server
 * GET /api/v1/loan-schemes
 */
export const fetchLoanSchemes = async () => {
  return await api.get('/api/v1/loan-schemes');
};

/**
 * Submit gold loan application lead
 * POST /api/v1/leads/submit
 * @param {object} payload - { customerName, mobileNumber, grossWeightGrams, netWeightGrams, purityKarat, selectedPlanId }
 */
export const submitLead = async (payload) => {
  return await api.post('/api/v1/leads/submit', payload);
};

/**
 * Fetch submitted leads for Partner/Admin Dashboard
 * GET /api/v1/leads
 */
export const fetchLeads = async () => {
  return await api.get('/api/v1/leads');
};

export default api;
