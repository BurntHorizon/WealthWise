import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add user ID to requests
api.interceptors.request.use(
  (config) => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      config.headers['X-User-Id'] = userId;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Authentication
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.id) {
    localStorage.setItem('userId', response.data.id);
    localStorage.setItem('userEmail', response.data.email);
    localStorage.setItem('userName', response.data.full_name);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userName');
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('userId');
};

// Dashboard
export const getDashboard = async () => {
  const response = await api.get('/api/dashboard');
  return response.data;
};

// Accounts
export const getAccounts = async () => {
  const response = await api.get('/api/accounts');
  return response.data;
};

// Credit Score
export const getCreditScore = async () => {
  const response = await api.get('/api/credit/score');
  return response.data;
};

// Insights
export const getInsights = async () => {
  const response = await api.get('/api/insights');
  return response.data;
};

export const generateInsights = async () => {
  const response = await api.post('/api/insights/generate');
  return response.data;
};

// Transactions
export const getTransactions = async (limit = 10) => {
  const response = await api.get(`/api/transactions?limit=${limit}`);
  return response.data;
};

export default api;
