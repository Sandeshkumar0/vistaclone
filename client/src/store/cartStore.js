import { create } from 'zustand';
import * as cartService from '../services/cartService';

export const useCartStore = create((set, get) => ({
  cart: null,
  loading: false,
  error: '',
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setCart: (cart) => set({ cart }),
  loadCart: async () => {
    set({ loading: true, error: '' });
    try {
      const data = await cartService.getCart();
      set({ cart: data.cart, loading: false });
      return data.cart;
    } catch (error) {
      set({
        error: error.response?.data?.message || error.message || 'Failed to load cart.',
        loading: false,
      });
      throw error;
    }
  },
  addItem: async (payload) => {
    const data = await cartService.addCartItem(payload);
    set({ cart: data.cart });
    return data;
  },
  updateItem: async (itemId, payload) => {
    const data = await cartService.updateCartItem(itemId, payload);
    set({ cart: data.cart });
    return data;
  },
  removeItem: async (itemId) => {
    const data = await cartService.removeCartItem(itemId);
    set({ cart: data.cart });
    return data;
  },
  clearCart: async () => {
    const data = await cartService.clearCart();
    set({ cart: data.cart });
    return data;
  },
  itemCount: () => get().cart?.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0,
  subtotal: () =>
    get().cart?.items?.reduce((sum, item) => sum + Number(item.calculatedPrice || 0), 0) || 0,
}));
