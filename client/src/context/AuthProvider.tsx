import { useState, type ReactNode } from "react";
import {
  AuthContext,
  type AuthUser,
} from "./AuthContext";
import api from "../services/api";

interface AuthResponse {
  access_token: string;
  user: AuthUser;
}

const TOKEN_KEY = "skillbridge_token";
const USER_KEY = "skillbridge_user";

function getSavedUser(): AuthUser | null {
  const savedUser = localStorage.getItem(USER_KEY);

  if (!savedUser) {
    return null;
  }

  try {
    return JSON.parse(savedUser) as AuthUser;
  } catch {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY),
  );

  const [user, setUser] = useState<AuthUser | null>(() => getSavedUser());

  function saveSession(response: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, response.access_token);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));

    setToken(response.access_token);
    setUser(response.user);
  }

  async function login(email: string, password: string): Promise<void> {
    const response = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    saveSession(response.data);
  }

  async function register(
    name: string,
    email: string,
    password: string,
    role: "CUSTOMER" | "PROVIDER",
  ): Promise<void> {
    const response = await api.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
      role,
    });

    saveSession(response.data);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
