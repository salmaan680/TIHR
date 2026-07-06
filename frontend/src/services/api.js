import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const publicApiRoot = baseURL.replace(/\/api\/?$/, '');

const api = axios.create({
  baseURL,
});

// Token can be in localStorage (remember me) or sessionStorage (session only)
const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const toPublicFileUrl = (filePath) => {
  if (!filePath) {
    return '#';
  }

  if (filePath.startsWith('http')) {
    return filePath;
  }

  return `${publicApiRoot}${filePath}`;
};

export default api;
