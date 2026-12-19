import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export const registerStudent = (student) => api.post('/auth/register', student);
export const loginStudent = (credentials) => api.post('/auth/login', credentials);
export const getCurrentStudent = () => api.get('/auth/me');
export const logoutStudent = () => api.post('/auth/logout');
export const getApplications = (params = {}) => api.get('/applications', { params });
export const getApplicationStats = () => api.get('/applications/stats');
export const createApplication = (application) => api.post('/applications', application);
export const updateApplication = (id, application) => api.patch(`/applications/${id}`, application);
export const deleteApplication = (id) => api.delete(`/applications/${id}`);
