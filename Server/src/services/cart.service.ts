import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";

const MAX_CART_ITEM_QUANTITY = 99;

const cartProductSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  images: true,
  stock: true,
  isActive: true,
};

export async function getCart(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: { select: cartProductSelect },
        },
      },
    },
  });

  if (!cart) {
    return {
      id: null,
      items: [],
      subtotal: 0,
      totalItems: 0,
      hasUnavailableItems: false,
    };
  }

  const items = cart.items.map((row) => {
    const isAvailable = row.product.isActive && row.product.stock >= row.quantity;
    const lineTotal = row.product.price * row.quantity;

    return {
      id: row.id,
      productId: row.productId,
      quantity: row.quantity,
      lineTotal,
      isAvailable,
      product: row.product,
    };
  });

  const availableItems = items.filter((item) => item.isAvailable);
  const subtotal = availableItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const totalItems = availableItems.reduce((sum, item) => sum + item.quantity, 0);
  const hasUnavailableItems = items.some((item) => !item.isAvailable);

  return {
    id: cart.id,
    items,
    subtotal,
    totalItems,
    hasUnavailableItems,
  };
}

export async function addToCart(userId: string, productId: string, quantity: number) {
  await prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: productId, isActive: true },
      select: { id: true, stock: true },
    });

    if (!product) {
      throw new AppError(404, "Product not found or unavailable");
    }

    const userCart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true },
    });

    const existing = await tx.cartItem.findUnique({
      where: {
        cartId_productId: { cartId: userCart.id, productId },
      },
      select: { quantity: true },
    });

    const newQuantity = (existing?.quantity ?? 0) + quantity;

    if (newQuantity > MAX_CART_ITEM_QUANTITY) {
      throw new AppError(400, `Maximum ${MAX_CART_ITEM_QUANTITY} units per item allowed in cart`);
    }

    if (newQuantity > product.stock) {
      throw new AppError(
        400,
        product.stock === 0
          ? "Product is out of stock"
          : `Only ${product.stock} item(s) available in stock`,
      );
    }

    await tx.cartItem.upsert({
      where: {
        cartId_productId: { cartId: userCart.id, productId },
      },
      create: { cartId: userCart.id, productId, quantity },
      update: { quantity: newQuantity },
    });
  });

  return getCart(userId);
}

export async function updateCartItem(userId: string, productId: string, quantity: number) {
  if (quantity === 0) {
    return removeCartItem(userId, productId);
  }

  if (quantity > MAX_CART_ITEM_QUANTITY) {
    throw new AppError(400, `Maximum ${MAX_CART_ITEM_QUANTITY} units per item allowed in cart`);
  }

  await prisma.$transaction(async (tx) => {
    const userCart = await tx.cart.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!userCart) {
      throw new AppError(404, "Item not found in cart");
    }

    const existing = await tx.cartItem.findUnique({
      where: {
        cartId_productId: { cartId: userCart.id, productId },
      },
      include: {
        product: { select: { isActive: true, stock: true } },
      },
    });

    if (!existing) {
      throw new AppError(404, "Item not found in cart");
    }

    if (!existing.product.isActive) {
      throw new AppError(400, "Product is no longer available");
    }

    if (quantity > existing.product.stock) {
      throw new AppError(
        400,
        existing.product.stock === 0
          ? "Product is out of stock"
          : `Only ${existing.product.stock} item(s) available in stock`,
      );
    }

    await tx.cartItem.update({
      where: {
        cartId_productId: { cartId: userCart.id, productId },
      },
      data: { quantity },
    });
  });

  return getCart(userId);
}

export async function removeCartItem(userId: string, productId: string) {
  const userCart = await prisma.cart.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!userCart) {
    throw new AppError(404, "Item not found in cart");
  }

  try {
    await prisma.cartItem.delete({
      where: {
        cartId_productId: { cartId: userCart.id, productId },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new AppError(404, "Item not found in cart");
    }
    throw error;
  }

  return getCart(userId);
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({
    where: { cart: { userId } },
  });

  return getCart(userId);
}
