import express from "express";
import {
  handleChangePassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleUpdateProfile,
} from "../controllers/auth.controller";
import { createRateLimiter } from "../middlewares/rateLimit";
import { requireAuth } from "../middlewares/requireAuth";

const router = express.Router();

const authRateLimiter = createRateLimiter(20, 15 * 60 * 1000);

router.post("/register", authRateLimiter, handleRegister);
router.post("/login", authRateLimiter, handleLogin);
router.post("/logout", handleLogout);
router.get("/me", requireAuth, handleMe);
router.patch("/me", requireAuth, handleUpdateProfile);
router.patch("/change-password", requireAuth, handleChangePassword);

export default router;
