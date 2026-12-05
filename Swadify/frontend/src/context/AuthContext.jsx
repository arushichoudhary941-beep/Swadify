import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("swadify_token")));

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem("swadify_token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const profile = await api.getProfile();
      setUser(profile);
      return profile;
    } catch {
      localStorage.removeItem("swadify_token");
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem("swadify_token", res.access_token);
    setUser(res.user);
    return res.user;
  };

  const signup = async (payload) => {
    const res = await api.signup(payload);
    localStorage.setItem("swadify_token", res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem("swadify_token");
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const updated = await api.updateProfile(payload);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
