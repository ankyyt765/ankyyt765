// Centralised API client + auth context
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { storage } from "@/src/utils/storage";

const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || "";
export const API = `${BASE}/api`;
export const WS_URL = `${BASE.replace(/^http/, "ws")}/api/ws/dashboard`;

export type User = {
  id: string;
  email: string;
  name: string;
  role: "worker" | "admin";
};

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    name: string,
    role: "worker" | "admin"
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
};

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await storage.secureGet<string>("ft_token", "");
      const u = await storage.getItem<string>("ft_user", "");
      if (t && u) {
        try {
          setToken(t);
          setUser(JSON.parse(u));
        } catch {}
      }
      setLoading(false);
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.detail || "Login failed" };
      await storage.secureSet("ft_token", data.access_token);
      await storage.setItem("ft_user", JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: "Network error" };
    }
  }, []);

  const register = useCallback(
    async (email: string, password: string, name: string, role: "worker" | "admin") => {
      try {
        const res = await fetch(`${API}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name, role }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.detail || "Registration failed" };
        await storage.secureSet("ft_token", data.access_token);
        await storage.setItem("ft_user", JSON.stringify(data.user));
        setToken(data.access_token);
        setUser(data.user);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await storage.secureRemove("ft_token");
    await storage.removeItem("ft_user");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

// Authenticated fetch helper
export async function apiFetch(path: string, opts: RequestInit = {}, token?: string | null) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...opts, headers });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const err = (data && (data.detail || data.message)) || "Request failed";
    throw new Error(typeof err === "string" ? err : JSON.stringify(err));
  }
  return data;
}
