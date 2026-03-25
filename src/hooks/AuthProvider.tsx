import { createContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { bootstrapChat } from "../features/chat/chat.bootstrap";

import { socketStore } from "../stores/SocketStore";
import { observer } from "mobx-react-lite";

interface User {
  token: string;
  id: number;
  name?: string;
  role: string;
}

interface AuthContextType {
  auth: User | null;
  setAuth: (user: User | null) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = observer(({ children }: AuthProviderProps) => {
  const [auth, setAuth] = useState<User | null>(null);

  // Carrega usuário do localStorage ao iniciar
  useEffect(() => {
    const userString = localStorage.getItem("user");
    if (userString) {
      try {
        const user = JSON.parse(userString);
        setAuth(user);
      } catch {
        localStorage.removeItem("user");
      }
    }
  }, []);

  const isAuthenticated = !!auth?.token;

  useEffect(() => {
    if (!auth?.token) return;
  
    bootstrapChat();
  }, [auth?.token, socketStore.isReady]);

  return (
    <AuthContext.Provider value={{ auth, setAuth, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
});

export default AuthContext;