import api from './api';

export const resourceService = {
  list: async (resource, params = {}) => {
    const { data } = await api.get(`/${resource}`, { params });
    return data;
  },
  get: async (resource, id) => {
    const { data } = await api.get(`/${resource}/${id}`);
    return data;
  },
  create: async (resource, payload) => {
    const { data } = await api.post(`/${resource}`, payload);
    return data;
  },
  update: async (resource, id, payload) => {
    const { data } = await api.patch(`/${resource}/${id}`, payload);
    return data;
  },
  remove: async (resource, id) => {
    const { data } = await api.delete(`/${resource}/${id}`);
    return data;
  },
  updateApplicationStatus: async (id, payload) => {
    const { data } = await api.patch(`/applications/${id}/status`, payload);
    return data;
  },
  uploadDocument: async (formData) => {
    const { data } = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },
  getSummary: async () => {
    const { data } = await api.get('/reports/summary');
    return data;
  },
  getNotifications: async (params = {}) => {
    const { data } = await api.get('/notifications', { params });
    return data;
  },
  markNotificationRead: async (id) => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data;
  },
  markAllNotificationsRead: async () => {
    const { data } = await api.patch('/notifications/mark-all-read');
    return data;
  },
};
