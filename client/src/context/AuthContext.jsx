import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import * as authService from '../services/authService';
import { useAuthStore } from '../store/authStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const hydratedRef = useRef(false);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    if (hydratedRef.current) {
      return undefined;
    }

    hydratedRef.current = true;
    let active = true;

    async function loadSession() {
      if (!token) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const data = await authService.me();
        if (active) {
          setSession({ token, user: data.user });
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      active = false;
    };
  }, [token, setSession, clearSession, setLoading]);

  async function login(values) {
    const data = await authService.login(values);
    setSession(data);
    return data;
  }

  async function signup(values) {
    const data = await authService.signup(values);
    setSession(data);
    return data;
  }

  async function logout() {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token),
      login,
      signup,
      logout,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
