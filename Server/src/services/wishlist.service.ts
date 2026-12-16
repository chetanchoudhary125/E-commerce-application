import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";

const wishlistProductSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  images: true,
  stock: true,
  isActive: true,
};

export const getWishlist = async (userId: string) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "desc" },
        include: { product: { select: wishlistProductSelect } },
      },
    },
  });

  if (!wishlist) {
    return { id: null, userId, items: [] };
  }

  return wishlist;
};

export const addToWishlist = async (userId: string, productId: string) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    select: { id: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const wishlist = await prisma.wishlist.upsert({
    where: { userId },
    create: { userId },
    update: {},
    select: { id: true },
  });

  try {
    return await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
      include: { product: { select: wishlistProductSelect } },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError(409, "Already in your wishlist");
    }
    throw error;
  }
};

export const removeFromWishlist = async (userId: string, productId: string) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!wishlist) {
    throw new AppError(404, "Item not found in wishlist");
  }

  const result = await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, productId },
  });
  if (result.count === 0) {
    throw new AppError(404, "Item not found in wishlist");
  }
};
