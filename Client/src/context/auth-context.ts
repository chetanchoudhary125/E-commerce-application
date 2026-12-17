import { createContext } from "react";
import type { AuthUser, LoginCredentials, RegisterCredentials } from "../types/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  register: (credentials: RegisterCredentials) => Promise<AuthUser>;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  updateProfile: (name: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
