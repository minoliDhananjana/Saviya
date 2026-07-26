import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, logoutUser, registerUser, getMe } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(() => {
    try { return JSON.parse(localStorage.getItem("saviya_user")) || null; }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // On mount — verify token is still valid
  useEffect(() => {
    const token = localStorage.getItem("saviya_token");
    if (!token) { setLoading(false); return; }

    getMe()
      .then(({ data }) => setUser(data.user))
      .catch(() => clearAuth())
      .finally(() => setLoading(false));
  }, []);

  const saveAuth = (token, userData) => {
    localStorage.setItem("saviya_token", token);
    localStorage.setItem("saviya_user", JSON.stringify(userData));
    setUser(userData);
    setError(null);
  };

  const clearAuth = () => {
    localStorage.removeItem("saviya_token");
    localStorage.removeItem("saviya_user");
    setUser(null);
  };

  // Merge a partial update (e.g. after saving bank details/location) into the
  // cached user without a full re-login.
  const updateUser = (partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem("saviya_user", JSON.stringify(next));
      return next;
    });
  };

  const login = async (credentials) => {
    setError(null);
    const { data } = await loginUser(credentials);
    saveAuth(data.token, data.user);
    return data.user;
  };

  const register = async (formData) => {
    setError(null);
    const { data } = await registerUser(formData);
    // Orgs/volunteers pending admin approval get no token — don't fake a session.
    if (data.token) saveAuth(data.token, data.user);
    return data.user;
  };

  const logout = async () => {
    try { await logoutUser(); } catch { /* ignore */ }
    clearAuth();
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
