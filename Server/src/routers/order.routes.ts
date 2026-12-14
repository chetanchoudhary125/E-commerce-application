import { Router } from "express";
import {
  handleCancelMyOrder,
  handleCheckout,
  handleGetAllOrders,
  handleGetMyOrders,
  handleGetOrderById,
  handleGetOrderStats,
  handleUpdateOrderStatus,
} from "../controllers/order.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.post("/", handleCheckout);
router.get("/", handleGetMyOrders);
// Must be registered before "/:id" so "admin" is not matched as :id
router.get("/admin/stats", requireAdmin, handleGetOrderStats);
router.get("/admin/all", requireAdmin, handleGetAllOrders);
router.get("/:id", handleGetOrderById);
router.post("/:id/cancel", handleCancelMyOrder);
router.patch("/:id/status", requireAdmin, handleUpdateOrderStatus);

export default router;
