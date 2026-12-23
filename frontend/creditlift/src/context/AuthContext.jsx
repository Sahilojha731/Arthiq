import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

/**
 * Extract a user-friendly error message from an Axios error.
 */
const getErrorMessage = (error, fallback) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED' || !error.response) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }
  return fallback;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const hasCheckedAuth = useRef(false);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check authentication status once on application mount
  useEffect(() => {
    if (hasCheckedAuth.current) return;
    hasCheckedAuth.current = true;
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Clear user state if any protected API call reports 401 session expiry
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data.user);
      return { success: true, user: data.user, message: data.message };
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Failed to sign in. Please try again.'), {
        cause: error,
      });
    }
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setUser(data.user);
      return { success: true, user: data.user, message: data.message };
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Failed to create account. Please try again.'), {
        cause: error,
      });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    register,
    logout,
    fetchCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
