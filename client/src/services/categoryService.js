import api from './api';
export const getCategories = async () => {
  const { data } = await api.get('/categories');
  return data.data || data; // handle the expected backend response wrapper
};
export const createCategory = async (data) => await api.post('/categories', data);
export const updateCategory = async (id, data) => await api.put(`/categories/${id}`, data);
export const deleteCategory = async (id) => await api.delete(`/categories/${id}`);