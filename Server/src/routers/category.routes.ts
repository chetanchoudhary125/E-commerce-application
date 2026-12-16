import { Router } from "express";
import {
  handleGetCategories,
  handleGetCategoryBySlug,
} from "../controllers/category.controller";


const router = Router();

router.get("/", handleGetCategories);
router.get("/:slug", handleGetCategoryBySlug);

export default router;
