"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { login, logout, refresh } from "@/lib/api/auth";

type AuthContextValue = {
  status: "loading" | "in" | "out";
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {

  const [status, setStatus] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    async function restoreSession() {
      try {
        await refresh();
        setStatus("in");
      } catch {
        setStatus("out");
      }
    }
    restoreSession();
  }, []);

  async function signIn(email: string, password: string) {
    await login(email, password); 
    setStatus("in");
  }

  async function signOut() {
    await logout();
    setStatus("out");
  }

  return (
    <AuthContext.Provider value={{ status, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}