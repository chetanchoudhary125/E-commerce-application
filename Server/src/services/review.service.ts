import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";

export const createReview = async (
  userId: string,
  productId: string,
  rating: number,
  comment?: string,
) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const existing = await prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) {
    throw new AppError(409, "You've already reviewed this product");
  }

  return prisma.review.create({
    data: { userId, productId, rating, comment },
    include: { user: { select: { id: true, name: true } } },
  });
};

export const getProductReviews = async (productId: string, page: number, limit: number) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    select: { id: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const where = { productId };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.review.count({ where }),
  ]);

  return { reviews, total, page, totalPages: Math.ceil(total / limit) };
};

export const updateReview = async (
  userId: string,
  productId: string,
  reviewId: string,
  input: { rating?: number; comment?: string },
) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review || review.productId !== productId) {
    throw new AppError(404, "Review not found");
  }

  if (review.userId !== userId) {
    throw new AppError(403, "You can only edit your own review");
  }

  return prisma.review.update({
    where: { id: reviewId },
    data: input,
    include: { user: { select: { id: true, name: true } } },
  });
};

export const deleteReview = async (
  userId: string,
  productId: string,
  reviewId: string,
  isAdmin: boolean,
) => {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review || review.productId !== productId) {
    throw new AppError(404, "Review not found");
  }

  if (review.userId !== userId && !isAdmin) {
    throw new AppError(403, "You can only delete your own review");
  }

  await prisma.review.delete({ where: { id: reviewId } });
};
