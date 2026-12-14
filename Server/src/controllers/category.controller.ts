import type { Request, Response } from "express";
import { z } from "zod";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryBySlug,
  updateCategory,
} from "../services/category.service";
import { getParam } from "../utils/params";

const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().trim().max(500).optional(),
});

const updateCategorySchema = createCategorySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const handleCreateCategory = async (req: Request, res: Response) => {
  const parsed = createCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const category = await createCategory(parsed.data);
  return res.status(201).json({ success: true, category });
};

export const handleGetCategories = async (_req: Request, res: Response) => {
  const categories = await getCategories();
  return res.status(200).json({ success: true, categories });
};

export const handleGetCategoryBySlug = async (req: Request, res: Response) => {
  const slug = getParam(req.params.slug, "category slug");
  const category = await getCategoryBySlug(slug);
  return res.status(200).json({ success: true, category });
};

export const handleUpdateCategory = async (req: Request, res: Response) => {
  const id = getParam(req.params.id, "category ID");

  const parsed = updateCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const category = await updateCategory(id, parsed.data);
  return res.status(200).json({ success: true, category });
};

export const handleDeleteCategory = async (req: Request, res: Response) => {
  const id = getParam(req.params.id, "category ID");
  await deleteCategory(id);
  return res.status(200).json({ success: true, message: "Category deleted" });
};
