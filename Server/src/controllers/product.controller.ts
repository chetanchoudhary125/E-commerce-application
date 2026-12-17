import type { Request, Response } from "express";
import { z } from "zod";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductBySlug,
  getProducts,
  updateProduct,
} from "../services/product.service";
import { AppError } from "../utils/appError";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const httpUrlSchema = z
  .string()
  .url("Each image must be a valid URL")
  .refine(
    (url) => url.startsWith("http://") || url.startsWith("https://"),
    "Image URL must use http or https",
  );

const PG_INT_MAX = 2_147_483_647;

const optionalQueryString = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().trim().min(1).max(100).optional(),
);

const optionalQueryBool = z.preprocess(
  (v) => (v === "" ? undefined : v),
  z.enum(["true", "false"]).optional(),
);

const productSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(200),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  price: z.number().int().positive("Price must be a positive number, in paise").max(PG_INT_MAX),
  stock: z.number().int().min(0, "Stock cannot be negative").max(PG_INT_MAX),
  images: z.array(httpUrlSchema).max(10).default([]),
  categoryId: z.string().trim().min(1, "categoryId is required"),
});

const updateProductSchema = productSchema
  .extend({ isActive: z.boolean() })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

const productQuerySchema = z.object({
  categoryId: optionalQueryString,
  categorySlug: optionalQueryString,
  search: optionalQueryString,
  minPrice: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.coerce.number().int().min(0).max(PG_INT_MAX).optional(),
  ),
  maxPrice: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.coerce.number().int().min(0).max(PG_INT_MAX).optional(),
  ),
  inStock: optionalQueryBool,
  sort: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  ),
  isActive: optionalQueryBool,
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
  const parsed = productQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(400, "Invalid product query parameters");
  }

  const { minPrice, maxPrice, inStock, isActive: _ignored, ...rest } = parsed.data;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new AppError(400, "minPrice cannot be greater than maxPrice");
  }

  const result = await getProducts({
    page,
    limit,
    ...rest,
    minPrice,
    maxPrice,
    inStock: inStock === "true" ? true : undefined,
  });

  return res.status(200).json({ success: true, ...result });
};

export const handleGetAdminProducts = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 20);
  const parsed = productQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(400, "Invalid product query parameters");
  }

  const { inStock, isActive, ...rest } = parsed.data;
  const result = await getAdminProducts({
    page,
    limit,
    ...rest,
    inStock: inStock === undefined ? undefined : inStock === "true",
    isActive: isActive === undefined ? undefined : isActive === "true",
  });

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
  const { softDeleted } = await deleteProduct(id);
  return res.status(200).json({
    success: true,
    softDeleted,
    message: softDeleted
      ? "Product has existing orders and was marked inactive instead of being permanently deleted"
      : "Product deleted",
  });
};
