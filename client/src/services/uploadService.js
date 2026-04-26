import api from './api';

export async function getMyUploads() {
  const response = await api.get('/uploads/mine');
  return response.data;
}

export async function registerUpload(payload) {
  const response = await api.post('/uploads', payload);
  return response.data;
}
