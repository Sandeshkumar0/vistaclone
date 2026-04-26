import api from './api';

export async function getProducts(params = {}) {
  const response = await api.get('/products', { params });
  return response.data;
}

export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);
  return response.data;
}

export async function getProductBySlug(slug) {
  const response = await api.get(`/products/slug/${slug}`);
  return response.data;
}

export async function createProduct(payload) {
  const response = await api.post('/products', payload);
  return response.data;
}

export async function updateProduct(id, payload) {
  const response = await api.patch(`/products/${id}`, payload);
  return response.data;
}

export async function deleteProduct(id) {
  const response = await api.delete(`/products/${id}`);
  return response.data;
}

// ProductShape API calls
export async function getShapesByCategory(categorySlug) {
  const response = await api.get(`/shapes/category/${categorySlug}`);
  return response.data;
}

export async function getShapeById(shapeId) {
  const response = await api.get(`/shapes/${shapeId}`);
  return response.data;
}

export async function createShape(payload) {
  const response = await api.post('/shapes', payload);
  return response.data;
}

export async function updateShape(id, payload) {
  const response = await api.patch(`/shapes/${id}`, payload);
  return response.data;
}

export async function deleteShape(id) {
  const response = await api.delete(`/shapes/${id}`);
  return response.data;
}

// ProductTemplate API calls
export async function getTemplatesByProduct(productId, filters = {}) {
  const response = await api.get('/templates', {
    params: { productId, ...filters },
  });
  return response.data;
}

export async function getTemplateById(templateId) {
  const response = await api.get(`/templates/${templateId}`);
  return response.data;
}

export async function createTemplate(payload) {
  const response = await api.post('/templates', payload);
  return response.data;
}

export async function updateTemplate(id, payload) {
  const response = await api.patch(`/templates/${id}`, payload);
  return response.data;
}

export async function deleteTemplate(id) {
  const response = await api.delete(`/templates/${id}`);
  return response.data;
}
