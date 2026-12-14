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

interface ProductQuery {
  page: number;
  limit: number;
  categoryId?: string;
  search?: string;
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
  const { page, limit } = query;

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.search ? { name: { contains: query.search, mode: "insensitive" } } : {}),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total, page, totalPages: Math.ceil(total / limit) };
};

export const getProductBySlug = async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { category: true },
  });
  if (!product) {
    throw new AppError(404, "Product not found");
  }
  return product;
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

export const deleteProduct = async (id: string) => {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "Product not found");
  }

  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    // Keep past order history intact by soft-deleting ordered products
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    return;
  }

  try {
    await prisma.product.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
      return;
    }
    throw error;
  }
};
