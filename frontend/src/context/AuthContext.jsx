// ============================================================
// Contexte d'authentification
// Fournit : user, loading, login(), logout(), hasRole()
// ============================================================
import { createContext, useContext, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { storage } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recharge l'utilisateur au démarrage si un token existe
  useEffect(() => {
    const token = storage.getAccess();
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getMe()
      .then((u) => setUser(u))
      .catch(() => {
        storage.clear();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(username, password) {
    const data = await authApi.login(username, password);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  function hasRole(...roles) {
    return user ? roles.includes(user.role) : false;
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, hasRole, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be inside AuthProvider");
  return ctx;
}
