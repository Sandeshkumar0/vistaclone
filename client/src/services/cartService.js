import api from './api';

export async function getCart() {
  const response = await api.get('/cart');
  return response.data;
}

export async function addCartItem(payload) {
  const response = await api.post('/cart/items', payload);
  return response.data;
}

export async function updateCartItem(itemId, payload) {
  const response = await api.patch(`/cart/items/${itemId}`, payload);
  return response.data;
}

export async function removeCartItem(itemId) {
  const response = await api.delete(`/cart/items/${itemId}`);
  return response.data;
}

export async function clearCart() {
  const response = await api.delete('/cart/clear');
  return response.data;
}
