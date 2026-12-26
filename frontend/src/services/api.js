import axios from 'axios';

const API_BASE = '/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('safesphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password, role = 'USER') => api.post('/auth/register', { name, email, password, role }),
  getMe: () => api.get('/auth/me'),
};

export const riskAPI = {
  predict: (latitude, longitude, time = null) => api.post('/risk/predict', { latitude, longitude, time }),
  getTimeSeries: (lat, lng) => api.get(`/risk/time-series?lat=${lat}&lng=${lng}`),
  getHistory: () => api.get('/risk/history'),
};

export const incidentsAPI = {
  list: (statusFilter = 'VERIFIED', lat = null, lng = null) => {
    let url = `/incidents?status_filter=${statusFilter}`;
    if (lat && lng) url += `&lat=${lat}&lng=${lng}`;
    return api.get(url);
  },
  submit: (data) => api.post('/incidents', data),
  getById: (id) => api.get(`/incidents/${id}`),
};

export const hotspotsAPI = {
  getHotspots: (eps_km = 0.5, min_samples = 5) => api.get(`/hotspots?eps_km=${eps_km}&min_samples=${min_samples}`),
};

export const routesAPI = {
  analyze: (data) => api.post('/routes/analyze', data),
  getHistory: () => api.get('/routes/history'),
};

export const alertsAPI = {
  list: () => api.get('/alerts'),
  markRead: (id) => api.patch(`/alerts/${id}/read`),
};

export const emergencyAPI = {
  getContacts: () => api.get('/emergency/contacts'),
  createContact: (data) => api.post('/emergency/contacts', data),
  updateContact: (id, data) => api.put(`/emergency/contacts/${id}`, data),
  deleteContact: (id) => api.delete(`/emergency/contacts/${id}`),
  triggerSOS: (latitude, longitude, locationName = 'Current Location') =>
    api.post('/emergency/sos', null, { params: { latitude, longitude, location_name: locationName } }),
};

export const privacyAPI = {
  exportData: () => api.post('/privacy/export'),
  deleteAccount: () => api.delete('/privacy/account'),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getIncidentsQueue: (statusFilter = null) => {
    const url = statusFilter ? `/admin/incidents?status_filter=${statusFilter}` : '/admin/incidents';
    return api.get(url);
  },
  moderateIncident: (id, status, severity = null, moderation_note = null) =>
    api.patch(`/admin/incidents/${id}/moderate`, { status, severity, moderation_note }),
  getUsers: () => api.get('/admin/users'),
  changeRole: (userId, newRole) => api.patch(`/admin/users/${userId}/role?new_role=${newRole}`),
  getAuditLogs: () => api.get('/admin/audit-logs'),
};

export default api;
