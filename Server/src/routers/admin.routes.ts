import express from "express";

import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";

import {
  handleCreateCategory,
  handleDeleteCategory,
  handleUpdateCategory,
} from "../controllers/category.controller";
import {
  handleGetAllOrders,
  handleGetOrderStats,
  handleUpdateOrderStatus,
} from "../controllers/order.controller";
import {
  handleCreateProduct,
  handleDeleteProduct,
  handleGetAdminProducts,
  handleUpdateProduct,
} from "../controllers/product.controller";

import {
  handleGetAllUsers,
  handleUpdateUserRole,
  handleUpdateUserStatus,
} from "../controllers/user.controller";

const router = express.Router();

router.use(requireAuth, requireAdmin);

// ------------- Category ---------------------
router.post("/categories", handleCreateCategory);
router.put("/categories/:id", handleUpdateCategory);
router.delete("/categories/:id", handleDeleteCategory);

// ------------- Order --------------------------

router.get("/orders/all", handleGetAllOrders);
router.get("/orders/stats", handleGetOrderStats);
router.patch("/orders/:orderId/status", handleUpdateOrderStatus);

// ------------- Product --------------------------

router.get("/products", handleGetAdminProducts);
router.post("/products", handleCreateProduct);
router.put("/products/:id", handleUpdateProduct);
router.delete("/products/:id", handleDeleteProduct);

// ------------- User ------------------------------

router.get("/users", handleGetAllUsers);
router.patch("/users/:id/status", handleUpdateUserStatus);
router.patch("/users/:id/role", handleUpdateUserRole);


export default router 