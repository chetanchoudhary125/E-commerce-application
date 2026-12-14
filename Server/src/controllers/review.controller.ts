import type { Request, Response } from "express";
import { z } from "zod";
import {
  createReview,
  deleteReview,
  getProductReviews,
  updateReview,
} from "../services/review.service";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const reviewSchema = z.object({
  rating: z.number().int().min(1, "Rating must be 1-5").max(5, "Rating must be 1-5"),
  comment: z.string().trim().max(1000).optional(),
});

const updateReviewSchema = reviewSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const handleCreateReview = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");

  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const review = await createReview(
    req.user!.id,
    productId,
    parsed.data.rating,
    parsed.data.comment,
  );
  return res.status(201).json({ success: true, review });
};

export const handleGetProductReviews = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");
  const { page, limit } = parsePagination(req.query, 10);

  const result = await getProductReviews(productId, page, limit);
  return res.status(200).json({ success: true, ...result });
};

export const handleUpdateReview = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");
  const reviewId = getParam(req.params.reviewId, "review ID");

  const parsed = updateReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const review = await updateReview(req.user!.id, productId, reviewId, parsed.data);
  return res.status(200).json({ success: true, review });
};

export const handleDeleteReview = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");
  const reviewId = getParam(req.params.reviewId, "review ID");

  await deleteReview(req.user!.id, productId, reviewId, req.user!.role === "ADMIN");
  return res.status(200).json({ success: true, message: "Review deleted" });
};
