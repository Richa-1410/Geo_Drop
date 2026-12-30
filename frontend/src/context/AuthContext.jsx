import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("geodrop_token");
    if (!token) {
      setLoadingAuth(false);
      return;
    }

    apiClient
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem("geodrop_token");
        setUser(null);
      })
      .finally(() => setLoadingAuth(false));
  }, []);

  async function login(email, password) {
    const res = await apiClient.post("/auth/login", { email, password });
    localStorage.setItem("geodrop_token", res.data.token);
    setUser(res.data.user);
    setAuthModalOpen(false);
    return res.data.user;
  }

  async function register(name, email, password) {
    const res = await apiClient.post("/auth/register", {
      name,
      email,
      password,
    });
    localStorage.setItem("geodrop_token", res.data.token);
    setUser(res.data.user);
    setAuthModalOpen(false);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem("geodrop_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loadingAuth,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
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
