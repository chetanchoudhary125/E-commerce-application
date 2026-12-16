import type { Prisma } from "../../generated/prisma/client";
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

async function restoreOrderStock(
  tx: Prisma.TransactionClient,
  items: { productId: string; quantity: number }[],
) {
  const sorted = [...items].sort((a, b) => a.productId.localeCompare(b.productId));
  for (const item of sorted) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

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

    const deletedCartItems = await tx.cartItem.deleteMany({
      where: { id: { in: cart.items.map((item) => item.id) } },
    });

    if (deletedCartItems.count !== cart.items.length) {
      throw new AppError(409, "Cart changed during checkout, please try again");
    }

    return newOrder;
  });
};

export const getMyOrders = async (
  userId: string,
  page: number,
  limit: number,
  status?: OrderStatus,
) => {
  const where: Prisma.OrderWhereInput = {
    userId,
    ...(status ? { status } : {}),
  };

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
      ...(isAdmin ? { user: { select: { id: true, name: true, email: true } } } : {}),
    },
  });

  if (!order || (!isAdmin && order.userId !== userId)) {
    throw new AppError(404, "Order not found");
  }

  return order;
};

export const cancelMyOrder = async (userId: string, orderId: string) => {
  return prisma.$transaction(async (tx) => {
    // Claim the status transition atomically before restoring stock to prevent double-restores
    const claimed = await tx.order.updateMany({
      where: {
        id: orderId,
        userId,
        status: { in: ["PENDING", "CONFIRMED"] },
      },
      data: { status: "CANCELLED" },
    });

    if (claimed.count === 0) {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        select: { userId: true, status: true },
      });

      if (!existing || existing.userId !== userId) {
        throw new AppError(404, "Order not found");
      }

      throw new AppError(400, `Order cannot be cancelled once ${existing.status.toLowerCase()}`);
    }

    const updatedOrder = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
      },
    });

    await restoreOrderStock(tx, updatedOrder.items);
    return updatedOrder;
  });
};

export const getAllOrders = async (
  page: number,
  limit: number,
  filters: { status?: OrderStatus; search?: string } = {},
) => {
  const where: Prisma.OrderWhereInput = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.search
      ? {
          OR: [
            { id: { contains: filters.search, mode: "insensitive" } },
            { shippingName: { contains: filters.search, mode: "insensitive" } },
            { shippingPhone: { contains: filters.search } },
            { user: { email: { contains: filters.search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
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
    prisma.order.count({ where }),
  ]);

  return { orders, total, page, totalPages: Math.ceil(total / limit) };
};

export const getOrderStats = async () => {
  const [grouped, revenueAgg] = await Promise.all([
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
  ]);

  const statusCounts: Record<OrderStatus, number> = {
    PENDING: 0,
    CONFIRMED: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };

  let totalOrders = 0;
  for (const row of grouped) {
    statusCounts[row.status] = row._count._all;
    totalOrders += row._count._all;
  }

  return {
    totalOrders,
    totalRevenue: revenueAgg._sum.total ?? 0,
    statusCounts,
  };
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { status: true },
    });

    if (!order) {
      throw new AppError(404, "Order not found");
    }

    if (!ALLOWED_TRANSITIONS[order.status].includes(status)) {
      throw new AppError(400, `Cannot change order status from ${order.status} to ${status}`);
    }

    const claimed = await tx.order.updateMany({
      where: { id: orderId, status: order.status },
      data: { status },
    });

    if (claimed.count === 0) {
      throw new AppError(409, "Order status changed concurrently, please retry");
    }

    const updatedOrder = await tx.order.findUniqueOrThrow({
      where: { id: orderId },
      include: {
        items: {
          include: { product: { select: orderProductSelect } },
        },
      },
    });

    if (status === "CANCELLED") {
      await restoreOrderStock(tx, updatedOrder.items);
    }

    return updatedOrder;
  });
};
