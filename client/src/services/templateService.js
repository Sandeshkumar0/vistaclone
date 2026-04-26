import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getTemplatesByProduct = (productId) => api.get(`/templates/${productId}`);
export const createTemplate = (data) => api.post('/seller/templates', data);
export const deleteTemplate = (id) => api.delete(`/seller/templates/${id}`);