"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { login, logout, refresh, register } from "@/lib/api/auth";
import { getUser, userIdFromToken, type BasicUserInfo } from "@/lib/api/users"

type AuthContextValue = {
  status: "loading" | "in" | "out";
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (data: { email: string; username: string; password: string; firstName: string; lastName: string;}) => Promise<void>;
  modal: "login" | "register" | "reset" | null;
  openAuth: (mode: "login" | "register" | "reset") => void;
  closeAuth: () => void;
  user: BasicUserInfo | null;
  refreshUser: () => Promise<void>;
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
  const [modal, setModal] = useState<"login" | "register" | "reset" | null>(null);
  const [user, setUser] = useState<BasicUserInfo | null>(null);

  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await refresh();
        await loadUser(token);
        setStatus("in");
      } catch {
        setStatus("out");
      }
    }
    restoreSession();
  }, []);

  async function signIn(email: string, password: string) {
    const token = await login(email, password); 
    await loadUser(token);
    setStatus("in");
  }

  async function signOut() {
    await logout();
    setUser(null);
    setStatus("out");
  }

  async function signUp(data: {email: string; username: string; password: string; firstName: string; lastName: string}) {
    await register(data);
    const token = await login(data.email, data.password);
    await loadUser(token);
    setStatus("in");
  }

  async function loadUser(token: string) {
    try {
      setUser(await getUser(userIdFromToken(token)));
    } catch {
      setUser(null);
    }
  }

  async function refreshUser() {
  if (user) setUser(await getUser(user.id));
}

  return (
    <AuthContext.Provider value={{ status, signIn, signOut, signUp, modal, openAuth: setModal, closeAuth: () => setModal(null), user, refreshUser}}>
      {children}
    </AuthContext.Provider>
  );
}