import type { Request, Response } from "express";
import { z } from "zod";
import { OrderStatus } from "../../generated/prisma/enums";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
} from "../services/order.service";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2, "Name is required").max(100),
  shippingPhone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, "Enter a valid phone number"),
  shippingLine1: z.string().trim().min(3, "Address is required").max(200),
  shippingLine2: z.string().trim().max(200).optional(),
  shippingCity: z.string().trim().min(2, "City is required").max(100),
  shippingState: z.string().trim().min(2, "State is required").max(100),
  shippingPincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{4,10}$/, "Enter a valid pincode"),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(OrderStatus),
});

export const handleCheckout = async (req: Request, res: Response) => {
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const order = await createOrder(req.user!.id, parsed.data);
  return res.status(201).json({ success: true, order });
};

export const handleGetMyOrders = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 20);
  const result = await getMyOrders(req.user!.id, page, limit);
  return res.status(200).json({ success: true, ...result });
};

export const handleGetOrderById = async (req: Request, res: Response) => {
  const orderId = getParam(req.params.id, "order ID");
  const order = await getOrderById(req.user!.id, orderId, req.user!.role === "ADMIN");
  return res.status(200).json({ success: true, order });
};

export const handleGetAllOrders = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 20);
  const result = await getAllOrders(page, limit);
  return res.status(200).json({ success: true, ...result });
};

export const handleUpdateOrderStatus = async (req: Request, res: Response) => {
  const orderId = getParam(req.params.id, "order ID");

  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const order = await updateOrderStatus(orderId, parsed.data.status);
  return res.status(200).json({ success: true, order });
};
