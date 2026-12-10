import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import type { AuthenticatedUser } from "../types/express";

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token: unknown = req.cookies?.accessToken;

  if (typeof token !== "string" || token.length === 0) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return;
  }

  let payload: JwtPayload | string;

  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ["HS256"] });
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
    return;
  }

  if (typeof payload !== "object" || typeof payload.id !== "string" || !payload.id) {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    res.status(401).json({ success: false, message: "Invalid or inactive account" });
    return;
  }

  const authenticatedUser: AuthenticatedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
  req.user = authenticatedUser;
  next();
}
