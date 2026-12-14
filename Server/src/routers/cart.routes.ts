import express from "express";
import {
  handleAddToCart,
  handleClearCart,
  handleGetCart,
  handleRemoveCartItem,
  handleUpdateCartItem,
} from "../controllers/cart.controller";
import { requireAuth } from "../middlewares/requireAuth";

const router = express.Router();

// Every cart route requires a logged-in user
router.use(requireAuth);

router.get("/", handleGetCart);
router.delete("/", handleClearCart);
router.post("/items", handleAddToCart);
router.patch("/items/:productId", handleUpdateCartItem);
router.delete("/items/:productId", handleRemoveCartItem);

export default router;