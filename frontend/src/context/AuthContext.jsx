import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  checkHealth,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/auth.service";
import { clearAccessToken, setUnauthorizedHandler } from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverOffline, setServerOffline] = useState(false);

  const checkBackendAndRestoreSession = useCallback(async () => {
    setLoading(true);
    try {
      await checkHealth();
      setServerOffline(false);
    } catch (err) {
      const status = err?.response?.status;
      if (!err?.response || err.code === "ERR_NETWORK" || status >= 500) {
        setServerOffline(true);
        setUser(null);
        setLoading(false);
        return;
      }
    }

    try {
      const res = await getCurrentUser();
      setUser(res?.data || null);
    } catch (err) {
      if (!err?.response || err.code === "ERR_NETWORK") {
        setServerOffline(true);
      }
      clearAccessToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });
    checkBackendAndRestoreSession();
    return () => setUnauthorizedHandler(null);
  }, [checkBackendAndRestoreSession]);

  const login = useCallback(async ({ identifier, password }) => {
    const res = await loginUser({ identifier, password });
    const loggedInUser = res?.data?.user || null;
    setUser(loggedInUser);
    setServerOffline(false);
    return loggedInUser;
  }, []);

  const register = useCallback(async (formData) => {
    const res = await registerUser(formData);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await getCurrentUser();
    if (res?.data) {
      setUser(res.data);
    }
    return res?.data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      isAuthenticated: Boolean(user),
      loading,
      serverOffline,
      recheckServer: checkBackendAndRestoreSession,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, serverOffline, checkBackendAndRestoreSession, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
