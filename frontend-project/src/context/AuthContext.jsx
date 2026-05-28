import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("stockhub_user")) || null;
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("stockhub_token"));
  const [user, setUser] = useState(readStoredUser);

  function logout() {
    localStorage.removeItem("stockhub_token");
    localStorage.removeItem("stockhub_user");
    setToken(null);
    setUser(null);
  }

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);
    const { token: nextToken, user: nextUser } = response.data;

    localStorage.setItem("stockhub_token", nextToken);
    localStorage.setItem("stockhub_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);

    return response.data;
  }

  useEffect(() => {
    window.addEventListener("stockhub:unauthorized", logout);
    return () => window.removeEventListener("stockhub:unauthorized", logout);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
