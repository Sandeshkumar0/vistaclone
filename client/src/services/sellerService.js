import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getSellerDashboard = () => api.get('/seller/dashboard');
export const getSellerProducts = () => api.get('/seller/products');
export const createProduct = (data) => api.post('/seller/products', data);
export const updateProduct = (id, data) => api.put(`/seller/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/seller/products/${id}`);
export const toggleProductStatus = (id, status) => api.patch(`/seller/products/${id}/status`, { status });
export const uploadImage = (file, folder) => {
  const fd = new FormData(); fd.append('image', file); fd.append('folder', folder);
  return api.post('/upload', fd);
};