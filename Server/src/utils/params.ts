import { AppError } from "./appError";

export function getParam(value: string | string[] | undefined, name = "id"): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(400, `Valid ${name} is required`);
  }
  return value.trim();
}
