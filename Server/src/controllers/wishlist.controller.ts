import type { Request, Response } from "express";
import { z } from "zod";
import { addToWishlist, getWishlist, removeFromWishlist } from "../services/wishlist.service";
import { getParam } from "../utils/params";

const addToWishlistSchema = z.object({
  productId: z.string().trim().min(1, "productId is required"),
});

export const handleGetWishlist = async (req: Request, res: Response) => {
  const wishlist = await getWishlist(req.user!.id);
  return res.status(200).json({ success: true, wishlist });
};

export const handleAddToWishlist = async (req: Request, res: Response) => {
  const parsed = addToWishlistSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const item = await addToWishlist(req.user!.id, parsed.data.productId);
  return res.status(201).json({ success: true, item });
};

export const handleRemoveFromWishlist = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");
  await removeFromWishlist(req.user!.id, productId);
  return res.status(200).json({ success: true, message: "Removed from wishlist" });
};
