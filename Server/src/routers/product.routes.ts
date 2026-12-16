import { Router } from "express";
import {
  handleGetProductBySlug,
  handleGetProducts,
} from "../controllers/product.controller";

const router = Router();

router.get("/", handleGetProducts);
router.get("/:slug", handleGetProductBySlug);

export default router;
