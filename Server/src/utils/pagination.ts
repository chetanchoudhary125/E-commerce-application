import { z } from "zod";
import { AppError } from "./appError";

export function parsePagination(query: unknown, defaultLimit = 12) {
  const schema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(defaultLimit),
  });

  const parsed = schema.safeParse(query);
  if (!parsed.success) {
    throw new AppError(400, "Invalid pagination query parameters");
  }

  return parsed.data;
}
