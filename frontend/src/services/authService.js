import api from './api';

export const authService = {
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgotpassword', { email });
    return data;
  },
  resetPassword: async (resettoken, password) => {
    const { data } = await api.put(`/auth/resetpassword/${resettoken}`, { password });
    return data;
  },
};
