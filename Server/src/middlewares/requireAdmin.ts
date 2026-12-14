import type { Request, Response, NextFunction } from "express";
import  { Role } from "../../generated/prisma/enums";


export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== Role.ADMIN) {
    return res.status(403).json({ success: false, message: "Admin access required" });
  }
  next();
};
