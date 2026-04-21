import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('krules_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('krules_admin_token');
      sessionStorage.removeItem('krules_admin_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

export const adminAuth = {
  login: async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    if (data.role !== 'ADMIN') {
      throw new Error('관리자 계정이 아닙니다.');
    }
    sessionStorage.setItem('krules_admin_token', data.token);
    sessionStorage.setItem('krules_admin_user', JSON.stringify({
      username: data.username, role: data.role
    }));
    return data;
  },
  logout: () => {
    sessionStorage.removeItem('krules_admin_token');
    sessionStorage.removeItem('krules_admin_user');
  },
  isAuthed: () => !!sessionStorage.getItem('krules_admin_token'),
  user: () => {
    const s = sessionStorage.getItem('krules_admin_user');
    return s ? JSON.parse(s) : null;
  },
};
