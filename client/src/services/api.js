import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const tripAPI = {
  createTrip: (data) => api.post('/trips', data),
  getAllTrips: () => api.get('/trips'),
  getTripById: (id) => api.get(`/trips/${id}`),
  addMember: (tripId, userId) => api.post(`/trips/${tripId}/members`, { userId }),
};

export const expenseAPI = {
  createExpense: (data) => api.post('/expenses', data),
  getExpenses: (tripId) => api.get(`/expenses/trip/${tripId}`),
  getSettlements: (tripId) => api.get(`/expenses/trip/${tripId}/settlements`),
};

export default api;