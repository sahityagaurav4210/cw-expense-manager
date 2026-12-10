import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getMeApi, logoutAdminApi } from "../services/auth.service";
import { setAuthTokenAccessor } from "../api/axiosInstance";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const tokenRef = useRef(null);

  const setAuth = useCallback(({ user: nextUser, accessToken: nextToken }) => {
    if (nextUser) setUser(nextUser);
    if (nextToken !== undefined) {
      tokenRef.current = nextToken;
      setAccessToken(nextToken);
    }
  }, []);

  const clearAuth = useCallback(() => {
    tokenRef.current = null;
    setUser(null);
    setAccessToken(null);
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const res = await getMeApi();
      if (
        res.status === "success" &&
        res.data?.user &&
        res.data?.accessToken &&
        (res.data.user.role || "USER").toUpperCase() === "ADMIN"
      ) {
        setAuth({ user: res.data.user, accessToken: res.data.accessToken });
        return res.data;
      }
      throw new Error(res.message || "Failed to refresh admin session");
    } catch (err) {
      clearAuth();
      throw err;
    }
  }, [setAuth, clearAuth]);

  const logout = useCallback(async () => {
    try {
      await logoutAdminApi().catch(() => {});
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  }, [clearAuth, navigate]);

  useEffect(() => {
    setAuthTokenAccessor({
      getToken: () => tokenRef.current,
      onRefreshSuccess: (data) => setAuth(data),
      onAuthFailure: () => clearAuth(),
    });
  }, [setAuth, clearAuth]);

  useEffect(() => {
    let mounted = true;
    const hydrate = async () => {
      try {
        const res = await getMeApi();
        if (mounted && res.status === "success" && res.data?.user) {
          if ((res.data.user.role || "USER").toUpperCase() === "ADMIN") {
            setAuth({ user: res.data.user, accessToken: res.data.accessToken });
          } else {
            clearAuth();
          }
        }
      } catch {
        if (mounted) clearAuth();
      } finally {
        if (mounted) setIsInitialized(true);
      }
    };
    hydrate();
    return () => {
      mounted = false;
    };
  }, [setAuth, clearAuth]);

  const isAuthenticated = Boolean(user && (user.role || "").toUpperCase() === "ADMIN");

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated,
        isInitialized,
        setAuth,
        clearAuth,
        refreshToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
