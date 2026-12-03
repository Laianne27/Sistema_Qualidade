"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export interface AuthUser {
  sub: string;
  username: string;
  nome: string;
  perfil: "Administrador" | "Portaria" | "Laboratório" | "Fornecedor";
  fornecedor_id: number | null;
  fornecedor_cnpj: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  loginInternal: (username: string, senha: string) => Promise<void>;
  loginSupplier: (cnpj: string) => Promise<void>;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("qualihub_token");
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<AuthUser>("/auth/me")
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem("qualihub_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setSession = (token: string, u: AuthUser) => {
    localStorage.setItem("qualihub_token", token);
    setUser(u);
  };

  const loginInternal = async (username: string, senha: string) => {
    const res = await apiFetch<{ access_token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, senha }),
    });
    setSession(res.access_token, res.user);
  };

  const loginSupplier = async (cnpj: string) => {
    const res = await apiFetch<{ access_token: string; user: AuthUser }>("/auth/supplier-login", {
      method: "POST",
      body: JSON.stringify({ cnpj }),
    });
    setSession(res.access_token, res.user);
  };

  const logout = () => {
    localStorage.removeItem("qualihub_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginInternal, loginSupplier, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
