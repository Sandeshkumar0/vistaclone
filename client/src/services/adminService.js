import api from './api';

export async function getAdminStats() {
  const response = await api.get('/admin/stats');
  return response.data;
}

export async function getAdminOrders() {
  const response = await api.get('/admin/orders');
  return response.data;
}

export async function getAdminUsers() {
  const response = await api.get('/admin/users');
  return response.data;
}
