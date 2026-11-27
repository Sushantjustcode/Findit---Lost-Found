import { createContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("lf_token") || null,
  );
  const [loading, setLoading] = useState(true);

  // On mount: restore user session from stored token
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem("lf_token");
      if (!storedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/user/me");
        // Backend: { message, user }
        const userData = res.data?.user || res.data?.data?.user || res.data;
        setUser(userData);
        setToken(storedToken);
        localStorage.setItem("lf_user", JSON.stringify(userData));
      } catch {
        // Token invalid or expired – clear everything
        localStorage.removeItem("lf_token");
        localStorage.removeItem("lf_user");
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    // Backend: { message, data: { user, token } }
    const payload = res.data?.data || res.data;
    const newToken = payload.token;
    const userData = payload.user;
    localStorage.setItem("lf_token", newToken);
    localStorage.setItem("lf_user", JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return payload;
  }, []);

  const signup = useCallback(async (data) => {
    const res = await api.post("/auth/signup", data);
    // Backend: { message, data: { user, token } }
    const payload = res.data?.data || res.data;
    const newToken = payload.token;
    const userData = payload.user;
    if (newToken) {
      localStorage.setItem("lf_token", newToken);
      localStorage.setItem("lf_user", JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
    }
    return payload;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("lf_token");
    localStorage.removeItem("lf_user");
    setToken(null);
    setUser(null);
  }, []);

  const updateUserData = useCallback((newUserData) => {
    setUser(newUserData);
    localStorage.setItem("lf_user", JSON.stringify(newUserData));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, signup, logout, updateUserData }}
    >
      {children}
    </AuthContext.Provider>
  );
}
