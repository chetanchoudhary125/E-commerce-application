import { Router } from "express";
import {
  handleCreateProduct,
  handleDeleteProduct,
  handleGetProductBySlug,
  handleGetProducts,
  handleUpdateProduct,
} from "../controllers/product.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/", handleGetProducts);
router.get("/:slug", handleGetProductBySlug);
router.post("/", requireAuth, requireAdmin, handleCreateProduct);
router.put("/:id", requireAuth, requireAdmin, handleUpdateProduct);
router.delete("/:id", requireAuth, requireAdmin, handleDeleteProduct);

export default router;
