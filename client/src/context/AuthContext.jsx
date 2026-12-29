import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const readStoredSession = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const rawUser = localStorage.getItem("user") || sessionStorage.getItem("user");

  if (!token) return { token: null, user: null };

  try {
    return { token, user: rawUser ? JSON.parse(rawUser) : null };
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    return { token: null, user: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(readStoredSession);
  const [loading, setLoading] = useState(() => Boolean(readStoredSession().token));

  const clearSession = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setSession({ token: null, user: null });
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      setSession({ token: null, user: null });
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    api.get("/auth/me")
      .then((response) => {
        if (!active) return;
        const user = response.data?.data;
        if (!user?.id || !user?.role) {
          clearSession();
          return;
        }
        const storage = localStorage.getItem("token") ? localStorage : sessionStorage;
        storage.setItem("user", JSON.stringify(user));
        setSession({ token, user });
      })
      .catch(() => {
        if (active) clearSession();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleExpired = () => clearSession();
    window.addEventListener("trizen:auth-expired", handleExpired);
    return () => window.removeEventListener("trizen:auth-expired", handleExpired);
  }, []);

  const login = (data, remember = false) => {
    const { token, user } = data || {};
    if (!token || !user) throw new Error("Invalid login response");

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem("token", token);
    storage.setItem("user", JSON.stringify(user));
    setSession({ token, user });
    setLoading(false);
  };

  const logout = () => clearSession();

  const value = useMemo(() => ({
    token: session.token,
    user: session.user,
    loading,
    login,
    logout,
    isAuthenticated: Boolean(session.token && session.user),
  }), [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
