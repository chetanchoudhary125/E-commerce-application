import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { errorHandler } from "./middlewares/errorHandler";
import authRouter from "./routers/auth.routes";
import cartRouter from "./routers/cart.routes";
import categoryRouter from "./routers/category.routes";
import orderRouter from "./routers/order.routes";
import productRouter from "./routers/product.routes";
import reviewRouter from "./routers/review.routes";
import wishlistRouter from "./routers/wishlist.routes";

import adminRoutes from './routers/admin.routes'

const app = express();

app.get('/', (req, res) => {
  res.send("API Working")
})

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL.replace(/\/+$/, ""), credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ success: true, status: "ok" });
  } catch {
    res.status(503).json({ success: false, status: "unavailable" });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/products", productRouter);
app.use("/api/products/:productId/reviews", reviewRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);
app.use("/api/wishlist", wishlistRouter);

app.use('/api/admin', adminRoutes)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

export default app;
