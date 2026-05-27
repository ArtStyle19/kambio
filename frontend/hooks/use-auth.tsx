"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";
import { api, getStoredUser, getToken, removeToken, setStoredUser, setToken } from "@/lib/api";
import type { LoginPayload, RegisterPayload, UserMeOut } from "@/types";

interface AuthContextType {
  user: UserMeOut | null;
  isLoading: boolean;
  login: (data: LoginPayload) => Promise<void>;
  register: (data: RegisterPayload) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserMeOut | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const me = await api.auth.me();
      setUser(me);
      setStoredUser(me);
    } catch {
      removeToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) {
      setUser(stored);
      setIsLoading(false);
    }
    refresh();
  }, [refresh]);

  const login = useCallback(async (data: LoginPayload) => {
    const res = await api.auth.login(data);
    setToken(res.access_token);
    const me = await api.auth.me();
    setUser(me);
    setStoredUser(me);
  }, []);

  const register = useCallback(async (data: RegisterPayload) => {
    const res = await api.auth.register(data);
    setToken(res.access_token);
    const me = await api.auth.me();
    setUser(me);
    setStoredUser(me);
  }, []);

  const logout = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be within AuthProvider");
  return ctx;
}
