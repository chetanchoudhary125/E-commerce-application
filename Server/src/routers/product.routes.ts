import { Router } from "express";
import {
  handleCreateProduct,
  handleDeleteProduct,
  handleGetAdminProducts,
  handleGetProductBySlug,
  handleGetProducts,
  handleUpdateProduct,
} from "../controllers/product.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/", handleGetProducts);
// Must be registered before "/:slug" so "admin" is not matched as :slug
router.get("/admin/all", requireAuth, requireAdmin, handleGetAdminProducts);
router.get("/:slug", handleGetProductBySlug);
router.post("/", requireAuth, requireAdmin, handleCreateProduct);
router.put("/:id", requireAuth, requireAdmin, handleUpdateProduct);
router.delete("/:id", requireAuth, requireAdmin, handleDeleteProduct);

export default router;
