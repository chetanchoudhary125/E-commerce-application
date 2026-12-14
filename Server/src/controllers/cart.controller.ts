import type { Request, Response } from "express";
import { z } from "zod";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../services/cart.service";
import { getParam } from "../utils/params";

const addToCartSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(99).default(1),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0, "Quantity cannot be negative").max(99),
});

export const handleGetCart = async (req: Request, res: Response) => {
  const cart = await getCart(req.user!.id);
  return res.status(200).json({ success: true, cart });
};

export const handleAddToCart = async (req: Request, res: Response) => {
  const parsed = addToCartSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const cart = await addToCart(req.user!.id, parsed.data.productId, parsed.data.quantity);
  return res.status(200).json({
    success: true,
    message: "Item added to cart",
    cart,
  });
};

export const handleUpdateCartItem = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");

  const parsed = updateCartItemSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const cart = await updateCartItem(req.user!.id, productId, parsed.data.quantity);
  return res.status(200).json({
    success: true,
    message: parsed.data.quantity === 0 ? "Item removed from cart" : "Cart updated",
    cart,
  });
};

export const handleRemoveCartItem = async (req: Request, res: Response) => {
  const productId = getParam(req.params.productId, "product ID");
  const cart = await removeCartItem(req.user!.id, productId);

  return res.status(200).json({
    success: true,
    message: "Item removed from cart",
    cart,
  });
};

export const handleClearCart = async (req: Request, res: Response) => {
  const cart = await clearCart(req.user!.id);
  return res.status(200).json({
    success: true,
    message: "Cart cleared",
    cart,
  });
};
