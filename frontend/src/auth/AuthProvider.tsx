import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

type AuthContextType = {
  isAuthenticated: boolean;
  token: string | null;
  bootstrapped: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeJwtPayload(token?: string | null): Record<string, any> | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function extractUserNameFromToken(token?: string | null): string | null {
  const p = decodeJwtPayload(token);
  if (!p) return null;
  return (
    p.name ??
    p.nome ??
    p.preferred_username ??
    (([p.given_name, p.family_name].filter(Boolean).join(" ")) || null) ??
    p.username ??
    p.user_name ??
    p.email ??
    null
  );
}



const TOKEN_KEY = "token";
const USERNAME_KEY = "userName";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  useEffect(() => {
    setBootstrapped(true);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === TOKEN_KEY) {
        const newToken = localStorage.getItem(TOKEN_KEY);
        setToken(newToken);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isAuthenticated = !!token;

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });

    const receivedToken: string | undefined =
      data?.token || data?.access_token || data?.data?.token;

    if (!receivedToken) throw new Error("Token não retornado pelo servidor.");

    localStorage.setItem(TOKEN_KEY, receivedToken);
    setToken(receivedToken);

    const userNameFromResponse: string | undefined =
      data?.user?.name ?? data?.user?.nome ?? data?.name ?? data?.nome;

    const nameFromToken = extractUserNameFromToken(receivedToken);
    const finalName = userNameFromResponse ?? nameFromToken ?? null;
    if (finalName) {
      localStorage.setItem(USERNAME_KEY, finalName);
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    setToken(null);
  };

  const value = useMemo(
    () => ({ isAuthenticated, token, login, logout, bootstrapped }),
    [isAuthenticated, token, bootstrapped]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider />");
  return ctx;
}
