import api from './api';

export async function placeCheckoutOrder(payload) {
  const response = await api.post('/orders/checkout', payload);
  return response.data;
}

export async function getMyOrders() {
  const response = await api.get('/orders/mine');
  return response.data;
}

export async function getSellerOrders() {
  const response = await api.get('/orders/seller');
  return response.data;
}

export async function updateOrderStatus(orderId, status) {
  const response = await api.patch(`/orders/${orderId}/status`, { status });
  return response.data;
}
