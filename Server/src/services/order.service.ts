import type { OrderStatus } from "../../generated/prisma/enums";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";

interface ShippingAddress {
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2?: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
}

const orderProductSelect = {
  id: true,
  name: true,
  slug: true,
  images: true,
};

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const createOrder = async (userId: string, address: ShippingAddress) => {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
          // Sort by productId so concurrent checkouts lock product rows in a consistent order
          orderBy: { productId: "asc" },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError(400, "Your cart is empty");
    }

    for (const item of cart.items) {
      if (!item.product.isActive) {
        throw new AppError(400, `${item.product.name} is no longer available`);
      }

      const updated = await tx.product.updateMany({
        where: {
          id: item.productId,
          isActive: true,
          stock: { gte: item.quantity },
        },
        data: { stock: { decrement: item.quantity } },
      });

      if (updated.count === 0) {
        throw new AppError(400, `Not enough stock for ${item.product.name}`);
      }
    }

    const total = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    const newOrder = await tx.order.create({
      data: {
        userId,
        total,
        ...address,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
      },
    });

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });
};

export const getMyOrders = async (userId: string, page: number, limit: number) => {
  const where = { userId };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, page, totalPages: Math.ceil(total / limit) };
};

export const getOrderById = async (userId: string, orderId: string, isAdmin: boolean) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: { product: { select: orderProductSelect } },
      },
    },
  });

  if (!order || (!isAdmin && order.userId !== userId)) {
    throw new AppError(404, "Order not found");
  }

  return order;
};

export const getAllOrders = async (page: number, limit: number) => {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count(),
  ]);

  return { orders, total, page, totalPages: Math.ceil(total / limit) };
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError(404, "Order not found");
    }

    if (!ALLOWED_TRANSITIONS[order.status].includes(status)) {
      throw new AppError(400, `Cannot change order status from ${order.status} to ${status}`);
    }

    if (status === "CANCELLED") {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
      },
    });
  });
};
