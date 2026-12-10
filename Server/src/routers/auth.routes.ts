import express from "express";
import { handleLogin, handleLogout, handleMe, handleRegister } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = express.Router();

router.post("/register", handleRegister);
router.post("/login", handleLogin);
router.post("/logout", handleLogout);
router.get("/me", authenticate, handleMe);

export default router;