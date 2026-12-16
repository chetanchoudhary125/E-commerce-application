import type { Request, Response } from "express";
import { z } from "zod";
import { OrderStatus } from "../../generated/prisma/enums";
import {
  cancelMyOrder,
  createOrder,
  getAllOrders,
  getMyOrders,
  getOrderById,
  getOrderStats,
  updateOrderStatus,
} from "../services/order.service";
import { AppError } from "../utils/appError";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const checkoutSchema = z.object({
  shippingName: z.string().trim().min(2, "Name is required").max(100),
  shippingPhone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, "Enter a valid phone number"),
  shippingLine1: z.string().trim().min(3, "Address is required").max(200),
  shippingLine2: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => v || undefined),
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

function parseStatusFilter(raw: unknown): OrderStatus | undefined {
  if (raw === undefined || raw === "") return undefined;
  const parsed = z.nativeEnum(OrderStatus).safeParse(raw);
  if (!parsed.success) {
    throw new AppError(400, "Invalid order status filter");
  }
  return parsed.data;
}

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
  const status = parseStatusFilter(req.query.status);

  const result = await getMyOrders(req.user!.id, page, limit, status);
  return res.status(200).json({ success: true, ...result });
};

export const handleGetOrderById = async (req: Request, res: Response) => {
  const orderId = getParam(req.params.orderId, "order ID");
  const order = await getOrderById(req.user!.id, orderId, req.user!.role === "ADMIN");
  return res.status(200).json({ success: true, order });
};

export const handleCancelMyOrder = async (req: Request, res: Response) => {
  const orderId = getParam(req.params.orderId, "order ID");
  const order = await cancelMyOrder(req.user!.id, orderId);
  return res.status(200).json({ success: true, message: "Order cancelled", order });
};

export const handleGetAllOrders = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 20);
  const status = parseStatusFilter(req.query.status);
  const search =
    typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim().slice(0, 100)
      : undefined;

  const result = await getAllOrders(page, limit, { status, search });
  return res.status(200).json({ success: true, ...result });
};

export const handleGetOrderStats = async (_req: Request, res: Response) => {
  const stats = await getOrderStats();
  return res.status(200).json({ success: true, stats });
};

export const handleUpdateOrderStatus = async (req: Request, res: Response) => {
  const orderId = getParam(req.params.orderId, "order ID");

  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const order = await updateOrderStatus(orderId, parsed.data.status);
  return res.status(200).json({ success: true, order });
};
