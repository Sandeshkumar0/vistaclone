import api from './api';

export async function getMyDesigns() {
  const response = await api.get('/designs/mine');
  return response.data;
}

export async function getDesignById(id) {
  const response = await api.get(`/designs/${id}`);
  return response.data;
}

export async function createDesign(payload) {
  const response = await api.post('/designs', payload);
  return response.data;
}

export async function updateDesign(id, payload) {
  const response = await api.patch(`/designs/${id}`, payload);
  return response.data;
}

export async function deleteDesign(id) {
  const response = await api.delete(`/designs/${id}`);
  return response.data;
}
