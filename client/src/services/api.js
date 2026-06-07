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

export const roomAPI = {
  createRoom: (data) => api.post('/rooms/create', data),
  joinRoom: (roomId) => api.post('/rooms/join', { roomId }),
  getRoomById: (roomId) => api.get(`/rooms/${roomId}`),
  getAllRooms: () => api.get('/rooms'),
  leaveRoom: (roomId) => api.post(`/rooms/${roomId}/leave`),
};

export const expenseAPI = {
  createExpense: (data) => api.post('/expenses', data),
  getExpenses: (roomId) => api.get(`/expenses/room/${roomId}`),
  getSettlements: (roomId) => api.get(`/expenses/room/${roomId}/settlements`),
  deleteExpense: (expenseId) => api.delete(`/expenses/${expenseId}`),
};

export default api;