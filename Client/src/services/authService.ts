import axiosInstance from "../config/axiosInstance";
import type {
  AuthResponse,
  AuthUser,
  CurrentUserResponse,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

export const authService = {
  async register(credentials: RegisterCredentials): Promise<AuthUser> {
    const { data } = await axiosInstance.post<AuthResponse>("/auth/register", credentials);
    return data.user;
  },

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const { data } = await axiosInstance.post<AuthResponse>("/auth/login", credentials);
    return data.user;
  },

  async getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
    const { data } = await axiosInstance.get<CurrentUserResponse>("/auth/me", { signal });
    return data.user;
  },

  async updateProfile(name: string): Promise<AuthUser> {
    const { data } = await axiosInstance.patch<CurrentUserResponse>("/auth/me", { name });
    return data.user;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await axiosInstance.patch("/auth/change-password", { currentPassword, newPassword });
  },

  async logout(): Promise<void> {
    await axiosInstance.post("/auth/logout");
  },
};
