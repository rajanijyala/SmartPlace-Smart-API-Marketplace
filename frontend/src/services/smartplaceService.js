import axios from 'axios';
import apiClient from './apiClient';

export const authService = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  getMe: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const apiCatalogService = {
  list: (params) => apiClient.get('/apis', { params }).then((r) => r.data),
  categories: () => apiClient.get('/apis/categories').then((r) => r.data),
  getById: (id) => apiClient.get(`/apis/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post('/apis', payload).then((r) => r.data),
};

export const userService = {
  getProfile: () => apiClient.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/users/profile', payload).then((r) => r.data),
  toggleSavedApi: (apiId) => apiClient.post(`/users/saved-apis/${apiId}`).then((r) => r.data),
  getPreferences: () => apiClient.get('/users/preferences').then((r) => r.data),
  updatePreferences: (payload) => apiClient.put('/users/preferences', payload).then((r) => r.data),
};

export const apiKeyService = {
  list: () => apiClient.get('/keys').then((r) => r.data),
  generate: (payload) => apiClient.post('/keys', payload).then((r) => r.data),
  revoke: (id) => apiClient.patch(`/keys/${id}/revoke`).then((r) => r.data),
};

export const analyticsService = {
  getDashboard: () => apiClient.get('/analytics/dashboard').then((r) => r.data),
};

export const recommendationService = {
  getPersonalized: (params) => apiClient.get('/recommendations', { params }).then((r) => r.data),
  getSimilar: (apiId) => apiClient.get(`/recommendations/similar/${apiId}`).then((r) => r.data),
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

function resolveGatewayUrl(endpoint) {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint;
  }
  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const relativePath = normalized.startsWith('/api/')
    ? normalized.slice(4)
    : normalized === '/api'
      ? ''
      : normalized;
  return `${API_BASE_URL}${relativePath}`;
}

export const gatewayTestService = {
  callEndpoint: async ({ endpoint, method = 'GET', apiKey, body }) => {
    const targetUrl = resolveGatewayUrl(endpoint);
    const response = await axios({
      url: targetUrl,
      method,
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      data: method !== 'GET' ? body : undefined,
      validateStatus: () => true,
    });
    return {
      status: response.status,
      data: response.data,
    };
  },
};
