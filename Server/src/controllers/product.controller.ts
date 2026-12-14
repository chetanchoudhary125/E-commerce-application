import type { Request, Response } from "express";
import { z } from "zod";
import {
  createProduct,
  deleteProduct,
  getProductBySlug,
  getProducts,
  updateProduct,
} from "../services/product.service";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const httpUrlSchema = z
  .string()
  .url("Each image must be a valid URL")
  .refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "Image URL must use http or https",
  );

const productSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  price: z.number().int().positive("Price must be a positive number, in paise"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  images: z.array(httpUrlSchema).max(10).default([]),
  categoryId: z.string().trim().min(1, "categoryId is required"),
});

const updateProductSchema = productSchema
  .extend({ isActive: z.boolean() })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const handleCreateProduct = async (req: Request, res: Response) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const product = await createProduct(parsed.data);
  return res.status(201).json({ success: true, product });
};

export const handleGetProducts = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 12);
  const categoryId =
    typeof req.query.categoryId === "string" && req.query.categoryId.trim()
      ? req.query.categoryId.trim()
      : undefined;
  const search =
    typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim()
      : undefined;

  const result = await getProducts({ page, limit, categoryId, search });
  return res.status(200).json({ success: true, ...result });
};

export const handleGetProductBySlug = async (req: Request, res: Response) => {
  const slug = getParam(req.params.slug, "product slug");
  const product = await getProductBySlug(slug);
  return res.status(200).json({ success: true, product });
};

export const handleUpdateProduct = async (req: Request, res: Response) => {
  const id = getParam(req.params.id, "product ID");

  const parsed = updateProductSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const product = await updateProduct(id, parsed.data);
  return res.status(200).json({ success: true, product });
};

export const handleDeleteProduct = async (req: Request, res: Response) => {
  const id = getParam(req.params.id, "product ID");
  await deleteProduct(id);
  return res.status(200).json({ success: true, message: "Product deleted" });
};
