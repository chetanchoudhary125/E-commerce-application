import { Router } from "express";
import {
  handleGetAllUsers,
  handleUpdateUserRole,
  handleUpdateUserStatus,
} from "../controllers/user.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/", handleGetAllUsers);
router.patch("/:id/status", handleUpdateUserStatus);
router.patch("/:id/role", handleUpdateUserRole);

export default router;
