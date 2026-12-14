import express from "express";
import { handleLogin, handleLogout, handleMe, handleRegister } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/requireAuth";

const router = express.Router();

router.post("/register", handleRegister);
router.post("/login", handleLogin);
router.post("/logout", handleLogout);
router.get("/me", requireAuth, handleMe);

export default router;