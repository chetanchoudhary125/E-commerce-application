import { Router } from "express";
import {
  handleCreateReview,
  handleDeleteReview,
  handleGetProductReviews,
  handleUpdateReview,
} from "../controllers/review.controller";
import { requireAuth } from "../middlewares/requireAuth";

// mergeParams lets this router read :productId from "/api/products/:productId/reviews"
const router = Router({ mergeParams: true });

router.get("/", handleGetProductReviews);
router.post("/", requireAuth, handleCreateReview);
router.patch("/:reviewId", requireAuth, handleUpdateReview);
router.delete("/:reviewId", requireAuth, handleDeleteReview);

export default router;
