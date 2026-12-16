import express from "express";
import {
  handleChangePassword,
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleUpdateProfile,
} from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/requireAuth";

const router = express.Router();

router.post("/register", handleRegister);
router.post("/login", handleLogin);
router.post("/logout", handleLogout);
router.get("/me", requireAuth, handleMe);
router.patch("/me", requireAuth, handleUpdateProfile);
router.patch("/change-password", requireAuth, handleChangePassword);

export default router;
