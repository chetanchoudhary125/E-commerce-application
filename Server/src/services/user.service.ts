import type { Prisma } from "../../generated/prisma/client";
import { Role } from "../../generated/prisma/enums";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/appError";

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
};

export const getAllUsers = async (
  page: number,
  limit: number,
  filters: { search?: string; role?: Role } = {},
) => {
  const where: Prisma.UserWhereInput = {
    ...(filters.role ? { role: filters.role } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" } },
            { email: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: safeUserSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, totalPages: Math.ceil(total / limit) };
};

export const updateUserStatus = async (
  targetUserId: string,
  currentUserId: string,
  isActive: boolean,
) => {
  if (targetUserId === currentUserId && !isActive) {
    throw new AppError(400, "You cannot deactivate your own account");
  }

  const user = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!user) {
    throw new AppError(404, "User not found");
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { isActive },
    select: safeUserSelect,
  });
};

export const updateUserRole = async (
  targetUserId: string,
  currentUserId: string,
  role: Role,
) => {
  if (targetUserId === currentUserId && role !== Role.ADMIN) {
    throw new AppError(400, "You cannot remove your own admin role");
  }

  const user = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!user) {
    throw new AppError(404, "User not found");
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { role },
    select: safeUserSelect,
  });
};
