import { Router } from "express";
import {
  handleCreateReview,
  handleGetProductReviews,
  handleDeleteReview,
} from "../controllers/review.controller";
import { requireAuth } from "../middlewares/requireAuth";

// mergeParams lets this router read :productId from the path it gets
// mounted on in app.ts ("/api/products/:productId/reviews") — without
// it, req.params.productId would be undefined in here.
const router = Router({ mergeParams: true });

router.get("/", handleGetProductReviews);
router.post("/", requireAuth, handleCreateReview);
router.delete("/:reviewId", requireAuth, handleDeleteReview);

export default router;