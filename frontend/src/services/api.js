import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
        localStorage.setItem('access_token', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  getUsers: (params) => api.get('/auth/users/', { params }),
};

// ── Patients ──────────────────────────────────────────
export const patientAPI = {
  getProfile: () => api.get('/patients/profile/'),
  updateProfile: (data) => api.patch('/patients/profile/', data),
  getAll: (params) => api.get('/patients/', { params }),
  getById: (id) => api.get(`/patients/${id}/`),
  getMedicalHistoryById: (id) => api.get(`/patients/${id}/medical-history/`),
  getLabResultsById: (id) => api.get(`/patients/${id}/lab-results/`),
  getVitalsById: (id) => api.get(`/patients/${id}/vitals/`),
  getMedicalHistory: () => api.get('/patients/medical-history/'),
  addMedicalHistory: (data) => api.post('/patients/medical-history/', data),
  deleteMedicalHistory: (id) => api.delete(`/patients/medical-history/${id}/`),
  getLabResults: () => api.get('/patients/lab-results/'),
  uploadLabResult: (formData) => api.post('/patients/lab-results/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getVitals: () => api.get('/patients/vitals/'),
  addVital: (data) => api.post('/patients/vitals/', data),
};

// ── Doctors ───────────────────────────────────────────
export const doctorAPI = {
  getAll: (params) => api.get('/doctors/', { params }),
  getById: (id) => api.get(`/doctors/${id}/`),
  getProfile: () => api.get('/doctors/profile/'),
  updateProfile: (data) => api.patch('/doctors/profile/', data),
  getSchedule: () => api.get('/doctors/schedule/'),
  addSchedule: (data) => api.post('/doctors/schedule/', data),
  updateSchedule: (id, data) => api.patch(`/doctors/schedule/${id}/`, data),
  deleteSchedule: (id) => api.delete(`/doctors/schedule/${id}/`),
  getDepartments: () => api.get('/doctors/departments/'),
};

// ── Appointments ──────────────────────────────────────
export const appointmentAPI = {
  getAll: (params) => api.get('/appointments/', { params }),
  getById: (id) => api.get(`/appointments/${id}/`),
  create: (data) => api.post('/appointments/', data),
  update: (id, data) => api.patch(`/appointments/${id}/`, data),
  cancel: (id) => api.patch(`/appointments/${id}/`, { status: 'cancelled' }),
  updateStatus: (id, data) => api.patch(`/appointments/${id}/status/`, data),
};

// ── Prescriptions ─────────────────────────────────────
export const prescriptionAPI = {
  getAll: () => api.get('/prescriptions/'),
  getById: (id) => api.get(`/prescriptions/${id}/`),
  create: (data) => api.post('/prescriptions/', data),
};

// ── Notifications ─────────────────────────────────────
export const notificationAPI = {
  getAll: () => api.get('/notifications/'),
  markRead: (id) => api.patch(`/notifications/${id}/`),
  markAllRead: () => api.patch('/notifications/mark-all-read/'),
  delete: (id) => api.delete(`/notifications/${id}/`),
};
