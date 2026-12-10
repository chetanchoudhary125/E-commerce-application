import type { Request, Response } from "express";
import { z } from "zod";
import { registerUser, loginUser } from "../services/Auth.service";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const handleRegister = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  try {
    const result = await registerUser(parsed.data);
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    res.cookie("accessToken", result.token, COOKIE_OPTIONS);
    return res
      .status(201)
      .json({ success: true, message: "Registered successfully", user: result.user });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const handleLogin = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  try {
    const result = await loginUser(parsed.data);
    if (!result.ok) {
      return res.status(result.status).json({ success: false, message: result.message });
    }

    res.cookie("accessToken", result.token, COOKIE_OPTIONS);
    return res.status(200).json({ success: true, message: "Login successful", user: result.user });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const handleLogout = (_req: Request, res: Response) => {
  res.clearCookie("accessToken", COOKIE_OPTIONS);
  return res.status(200).json({ success: true, message: "Logged out" });
};

// export const handleMe = (req: Request, res: Response) => {
//   return res.status(200).json({ success: true, user: req.user });
// };