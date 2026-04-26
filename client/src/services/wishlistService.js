import api from './api';

export async function getWishlist() {
  const response = await api.get('/wishlist');
  return response.data;
}

export async function addToWishlist(productId) {
  const response = await api.post('/wishlist', { productId });
  return response.data;
}

export async function removeFromWishlist(productId) {
  const response = await api.delete(`/wishlist/${productId}`);
  return response.data;
}

export async function checkIfWishlisted(productId) {
  const response = await api.get(`/wishlist/${productId}/check`);
  return response.data;
}
