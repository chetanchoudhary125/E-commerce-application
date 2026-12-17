import type { Request, Response } from "express";
import { z } from "zod";
import { env } from "../config/env";
import {
  changePassword,
  loginUser,
  registerUser,
  updateProfile,
} from "../services/auth.service";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(72, "Password must be at most 72 characters"),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(72),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(72, "New password must be at most 72 characters"),
});

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: (env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
  path: "/",
};

const ACCESS_COOKIE_OPTIONS = {
  ...BASE_COOKIE_OPTIONS,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const handleRegister = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const { user, token } = await registerUser(parsed.data);
  res.cookie("accessToken", token, ACCESS_COOKIE_OPTIONS);

  return res.status(201).json({
    success: true,
    message: "Registered successfully",
    user,
  });
};

export const handleLogin = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const { user, token } = await loginUser(parsed.data);
  res.cookie("accessToken", token, ACCESS_COOKIE_OPTIONS);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    user,
  });
};

export const handleLogout = (_req: Request, res: Response) => {
  res.clearCookie("accessToken", BASE_COOKIE_OPTIONS);
  return res.status(200).json({ success: true, message: "Logged out" });
};

export const handleMe = (req: Request, res: Response) => {
  return res.status(200).json({ success: true, user: req.user });
};

export const handleUpdateProfile = async (req: Request, res: Response) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const user = await updateProfile(req.user!.id, parsed.data.name);
  return res.status(200).json({ success: true, user });
};

export const handleChangePassword = async (req: Request, res: Response) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  await changePassword(
    req.user!.id,
    parsed.data.currentPassword,
    parsed.data.newPassword,
  );
  return res.status(200).json({ success: true, message: "Password updated" });
};
