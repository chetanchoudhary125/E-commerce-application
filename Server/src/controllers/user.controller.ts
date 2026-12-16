import type { Request, Response } from "express";
import { z } from "zod";
import { Role } from "../../generated/prisma/enums";
import { getAllUsers, updateUserRole, updateUserStatus } from "../services/user.service";
import { AppError } from "../utils/appError";
import { parsePagination } from "../utils/pagination";
import { getParam } from "../utils/params";

const updateStatusSchema = z.object({
  isActive: z.boolean(),
});

const updateRoleSchema = z.object({
  role: z.nativeEnum(Role),
});

export const handleGetAllUsers = async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(req.query, 20);
  const search =
    typeof req.query.search === "string" && req.query.search.trim()
      ? req.query.search.trim().slice(0, 100)
      : undefined;

  let role: Role | undefined;
  if (req.query.role !== undefined && req.query.role !== "") {
    const parsedRole = z.nativeEnum(Role).safeParse(req.query.role);
    if (!parsedRole.success) {
      throw new AppError(400, "Invalid role filter");
    }
    role = parsedRole.data;
  }

  const result = await getAllUsers(page, limit, { search, role });
  return res.status(200).json({ success: true, ...result });
};

export const handleUpdateUserStatus = async (req: Request, res: Response) => {
  const userId = getParam(req.params.id, "user ID");
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const user = await updateUserStatus(userId, req.user!.id, parsed.data.isActive);
  return res.status(200).json({ success: true, user });
};

export const handleUpdateUserRole = async (req: Request, res: Response) => {
  const userId = getParam(req.params.id, "user ID");
  const parsed = updateRoleSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, errors: parsed.error.issues });
  }

  const user = await updateUserRole(userId, req.user!.id, parsed.data.role);
  return res.status(200).json({ success: true, user });
};
