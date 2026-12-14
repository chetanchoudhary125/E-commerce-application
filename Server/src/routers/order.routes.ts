import { Router } from "express";
import {
  handleCheckout,
  handleGetMyOrders,
  handleGetOrderById,
  handleGetAllOrders,
  handleUpdateOrderStatus,
} from "../controllers/order.controller";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.post("/", handleCheckout);
router.get("/", handleGetMyOrders);
// Must be registered before "/:id" — otherwise Express matches "admin"
// against :id first and this route never gets reached.
router.get("/admin/all", requireAdmin, handleGetAllOrders);
router.get("/:id", handleGetOrderById);
router.patch("/:id/status", requireAdmin, handleUpdateOrderStatus);

export default router;