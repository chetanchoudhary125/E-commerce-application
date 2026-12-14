import { Router } from "express";
import {
  handleCreateCategory,
  handleDeleteCategory,
  handleGetCategories,
  handleGetCategoryBySlug,
  handleUpdateCategory,
} from "../controllers/category.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/", handleGetCategories);
router.get("/:slug", handleGetCategoryBySlug);
router.post("/", requireAuth, requireAdmin, handleCreateCategory);
router.put("/:id", requireAuth, requireAdmin, handleUpdateCategory);
router.delete("/:id", requireAuth, requireAdmin, handleDeleteCategory);

export default router;
