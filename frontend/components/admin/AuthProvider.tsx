"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api-client";
import { setAccessToken } from "@/lib/auth";

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
}

interface AuthContextValue {
  user: AdminUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadMe = useCallback(async () => {
    try {
      const me = await api.get<AdminUser>("/auth/me", undefined, true);
      setUser(me);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    // Access token lives only in memory, so on a hard refresh we've lost it —
    // silently try to mint a new one from the httpOnly refresh cookie.
    (async () => {
      try {
        const tokens = await api.post<TokenResponse>("/auth/refresh", undefined, true);
        setAccessToken(tokens.access_token);
        await loadMe();
      } catch {
        setAccessToken(null);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [loadMe]);

  const login = useCallback(
    async (email: string, password: string) => {
      const tokens = await api.post<TokenResponse>("/auth/login", { email, password });
      setAccessToken(tokens.access_token);
      await loadMe();
    },
    [loadMe]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout", undefined, true);
    } catch {
      // ignore — clear client state regardless
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, isLoading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { ApiError };
