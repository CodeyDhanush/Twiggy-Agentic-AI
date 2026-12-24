import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getStoredToken, setStoredToken } from "../lib/api";
import type { Cart, User, UserPreferences } from "../types";

interface AuthContextValue {
  user: User | null;
  preferences: UserPreferences | null;
  cart: Cart | null;
  loading: boolean;
  login: (email: string, password: string, captchaToken?: string) => Promise<void>;
  loginWithGoogle: (payload: {
    credential: string;
    city?: string;
    diet?: string;
    allergens?: string[];
    defaultBudget?: number;
    captchaToken?: string;
  }) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    city: string;
    address?: string;
    diet: string;
    allergens: string[];
    defaultBudget: number;
    captchaToken?: string;
  }) => Promise<void>;
  loginAsEval: (payload: { diet: string; allergens: string[]; city: string; budget: number }) => Promise<void>;
  logout: () => void;
  refreshCart: () => Promise<Cart | null>;
  setCart: React.Dispatch<React.SetStateAction<Cart | null>>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshCart = useCallback(async (): Promise<Cart | null> => {
    if (!getStoredToken()) return null;
    try {
      const c = await api.getCart();
      setCart(c);
      return c;
    } catch {
      return null;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setPreferences(null);
      setCart(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.me();
      setUser(res.user);
      setPreferences(res.preferences);
      await refreshCart();
    } catch {
      setStoredToken(null);
      setUser(null);
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [refreshCart]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, captchaToken?: string) => {
    const res = await api.login({ email, password, captchaToken });
    setStoredToken(res.token);
    setUser(res.user);
    await refreshCart();
  };

  const loginWithGoogle = async (payload: {
    credential: string;
    city?: string;
    diet?: string;
    allergens?: string[];
    defaultBudget?: number;
    captchaToken?: string;
  }) => {
    const res = await api.googleLogin(payload);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshCart();
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    city: string;
    address?: string;
    diet: string;
    allergens: string[];
    defaultBudget: number;
    captchaToken?: string;
  }) => {
    const res = await api.register(payload);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshCart();
  };

  const loginAsEval = async (payload: { diet: string; allergens: string[]; city: string; budget: number }) => {
    const res = await api.evalToken(payload);
    setStoredToken(res.token);
    setUser(res.user);
    await refreshCart();
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setPreferences(null);
    setCart(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        cart,
        loading,
        login,
        loginWithGoogle,
        register,
        loginAsEval,
        logout,
        refreshCart,
        setCart,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
