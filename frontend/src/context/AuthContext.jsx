import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';
import { setAccessToken, registerLogoutHandler } from '../api/axiosInstance';
import { getErrorMessage } from '../utils/helpers';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true while we attempt silent auth on boot
  const [authError, setAuthError] = useState(null);

  const clearAuthState = useCallback(() => {
    setUser(null);
    setAccessToken(null);
  }, []);

  // On app boot, attempt to silently refresh using the httpOnly cookie.
  // This is what keeps the user logged in across page reloads without
  // ever storing the access token in localStorage.
  useEffect(() => {
    let isMounted = true;

    const bootstrapAuth = async () => {
      try {
        const { data } = await authApi.refreshToken();
        setAccessToken(data.data.accessToken);
        if (isMounted) setUser(data.data.user);
      } catch (error) {
        if (isMounted) clearAuthState();
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    bootstrapAuth();
    registerLogoutHandler(clearAuthState);

    return () => {
      isMounted = false;
    };
  }, [clearAuthState]);

  const login = useCallback(async (credentials) => {
    setAuthError(null);
    try {
      const { data } = await authApi.login(credentials);
      setAccessToken(data.data.accessToken);
      setUser(data.data.user);
      return { success: true };
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      return { success: false, message };
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthError(null);
    try {
      await authApi.register(payload);
      return { success: true };
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Even if the API call fails, clear local state so the UI
      // reflects "logged out" — the refresh cookie will simply expire.
    } finally {
      clearAuthState();
    }
  }, [clearAuthState]);

  const updateUserInState = useCallback((updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    login,
    register,
    logout,
    updateUserInState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
