import "dotenv/config";
import express, { type Request, type Response } from "express";
import cookieParser from "cookie-parser";

import authRouter from "./routers/auth.routes";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);

export default app;
