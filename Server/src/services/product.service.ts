import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";
import { slugify } from "../utils/slugify";

interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  categoryId: string;
  isActive?: boolean;
}

export type ProductSort = "newest" | "price_asc" | "price_desc";

interface ProductQuery {
  page: number;
  limit: number;
  categoryId?: string;
  categorySlug?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: ProductSort;
  isActive?: boolean;
}

const SORT_ORDER: Record<ProductSort, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
};

async function attachRatings<T extends { id: string }>(products: T[]) {
  if (products.length === 0) return [];

  const stats = await prisma.review.groupBy({
    by: ["productId"],
    where: { productId: { in: products.map((p) => p.id) } },
    _avg: { rating: true },
    _count: { _all: true },
  });

  const statsByProductId = new Map(
    stats.map((row) => [
      row.productId,
      {
        averageRating: row._avg.rating ? Number(row._avg.rating.toFixed(1)) : 0,
        reviewCount: row._count._all,
      },
    ]),
  );

  return products.map((product) => {
    const ratingInfo = statsByProductId.get(product.id) ?? {
      averageRating: 0,
      reviewCount: 0,
    };
    return { ...product, ...ratingInfo };
  });
}

async function queryProducts(where: Prisma.ProductWhereInput, query: ProductQuery) {
  const { page, limit, sort = "newest" } = query;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: SORT_ORDER[sort],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  const productsWithRatings = await attachRatings(products);
  return { products: productsWithRatings, total, page, totalPages: Math.ceil(total / limit) };
}

export const createProduct = async (input: ProductInput) => {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) {
    throw new AppError(400, "Category does not exist");
  }

  const slug = slugify(input.name);
  if (!slug) {
    throw new AppError(400, "Product name must contain letters or numbers");
  }

  const existing = await prisma.product.findFirst({
    where: { OR: [{ name: input.name }, { slug }] },
  });
  if (existing) {
    throw new AppError(409, "A product with this name already exists");
  }

  return prisma.product.create({
    data: { ...input, slug },
    include: { category: true },
  });
};

export const getProducts = async (query: ProductQuery) => {
  const priceFilter: Prisma.IntFilter = {
    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
  };

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.categorySlug ? { category: { slug: query.categorySlug } } : {}),
    ...(query.inStock ? { stock: { gt: 0 } } : {}),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined ? { price: priceFilter } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return queryProducts(where, query);
};

export const getAdminProducts = async (query: ProductQuery) => {
  const where: Prisma.ProductWhereInput = {
    ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.inStock === true ? { stock: { gt: 0 } } : {}),
    ...(query.inStock === false ? { stock: { equals: 0 } } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return queryProducts(where, query);
};

export const getProductBySlug = async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const ratingStats = await prisma.review.aggregate({
    where: { productId: product.id },
    _avg: { rating: true },
    _count: { _all: true },
  });

  return {
    ...product,
    averageRating: ratingStats._avg.rating ? Number(ratingStats._avg.rating.toFixed(1)) : 0,
    reviewCount: ratingStats._count._all,
  };
};

export const updateProduct = async (id: string, input: Partial<ProductInput>) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) {
      throw new AppError(400, "Category does not exist");
    }
  }

  let slug: string | undefined;
  if (input.name !== undefined) {
    slug = slugify(input.name);
    if (!slug) {
      throw new AppError(400, "Product name must contain letters or numbers");
    }

    const duplicate = await prisma.product.findFirst({
      where: { OR: [{ name: input.name }, { slug }], NOT: { id } },
    });
    if (duplicate) {
      throw new AppError(409, "A product with this name already exists");
    }
  }

  return prisma.product.update({
    where: { id },
    data: {
      ...input,
      ...(slug ? { slug } : {}),
    },
    include: { category: true },
  });
};

export const deleteProduct = async (id: string): Promise<{ softDeleted: boolean }> => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    // Keep past order history intact by soft-deleting ordered products
    if (product.isActive) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
    }
    return { softDeleted: true };
  }

  try {
    await prisma.product.delete({ where: { id } });
    return { softDeleted: false };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      return { softDeleted: true };
    }
    throw error;
  }
};
