import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";
import { slugify } from "../utils/slugify";

interface CategoryInput {
  name: string;
  description?: string;
}

export const createCategory = async ({ name, description }: CategoryInput) => {
  const slug = slugify(name);
  if (!slug) {
    throw new AppError(400, "Category name must contain letters or numbers");
  }

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name }, { slug }] },
  });
  if (existing) {
    throw new AppError(409, "A category with this name already exists");
  }

  return prisma.category.create({ data: { name, description, slug } });
};

export const getCategories = async () => {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
};

export const getCategoryBySlug = async (slug: string) => {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }
  return category;
};

export const updateCategory = async (id: string, input: Partial<CategoryInput>) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }

  let slug: string | undefined;
  if (input.name !== undefined) {
    slug = slugify(input.name);
    if (!slug) {
      throw new AppError(400, "Category name must contain letters or numbers");
    }

    const duplicate = await prisma.category.findFirst({
      where: { OR: [{ name: input.name }, { slug }], NOT: { id } },
    });
    if (duplicate) {
      throw new AppError(409, "A category with this name already exists");
    }
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(input.name !== undefined ? { name: input.name, slug } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
    },
  });
};

export const deleteCategory = async (id: string) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new AppError(404, "Category not found");
  }

  const productCount = await prisma.product.count({
    where: { categoryId: id },
  });
  if (productCount > 0) {
    throw new AppError(409, "Cannot delete a category that still has products in it");
  }

  await prisma.category.delete({ where: { id } });
};
