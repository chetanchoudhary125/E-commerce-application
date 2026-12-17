import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { authService } from "../services/authService";
import type { AuthUser, LoginCredentials, RegisterCredentials } from "../types/auth";
import { AuthContext } from "./auth-context";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    authService
      .getCurrentUser(controller.signal)
      .then((currentUser) => {
        setUser(currentUser);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    const registeredUser = await authService.register(credentials);
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const updateProfile = useCallback(async (name: string) => {
    const updatedUser = await authService.updateProfile(name);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, register, login, updateProfile, logout }),
    [user, isLoading, register, login, updateProfile, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
