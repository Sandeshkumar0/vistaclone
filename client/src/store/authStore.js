import { create } from 'zustand';
import { clearStoredToken, getStoredToken, setStoredToken } from '../utils/storage';

export const useAuthStore = create((set) => ({
  user: null,
  token: getStoredToken(),
  loading: true,
  setSession: ({ token, user }) => {
    if (token) {
      setStoredToken(token);
    }

    set({
      token,
      user,
      loading: false,
    });
  },
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  clearSession: () => {
    clearStoredToken();
    set({
      user: null,
      token: null,
      loading: false,
    });
  },
}));
