import { Router } from "express";
import {
  handleCancelMyOrder,
  handleCheckout,
  handleGetMyOrders,
  handleGetOrderById,
} from "../controllers/order.controller";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.post("/", handleCheckout);
router.get("/", handleGetMyOrders);
router.get("/:orderId", handleGetOrderById);
router.post("/:orderId/cancel", handleCancelMyOrder);     




export default router;
