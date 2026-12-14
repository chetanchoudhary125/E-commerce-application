import { Router } from "express";
import {
  handleGetWishlist,
  handleAddToWishlist,
  handleRemoveFromWishlist,
} from "../controllers/wishlist.controller";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.get("/", handleGetWishlist);
router.post("/", handleAddToWishlist);
router.delete("/:productId", handleRemoveFromWishlist);

export default router;
