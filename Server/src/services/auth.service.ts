import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Prisma } from "../../generated/prisma/client";
import { Role } from "../../generated/prisma/enums";
import { env } from "../config/env";
import { prisma } from "../config/prisma";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}

// No custom error class yet (that's part of the centralized error handling
// we're deferring) — "expected" failures are just returned as data instead
// of thrown, so the controller can respond with the right status without
// needing to parse an error message.
type AuthResult =
  | { ok: true; user: SafeUser; token: string }
  | { ok: false; status: number; message: string };

const signToken = (userId: string, role: Role) =>
  jwt.sign({ id: userId, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: "7d",
    algorithm: "HS256",
  });

export const registerUser = async ({
  name,
  email,
  password,
}: RegisterInput): Promise<AuthResult> => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, status: 409, message: "User already exists" };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return { ok: true, user, token: signToken(user.id, user.role) };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, status: 409, message: "User already exists" };
    }
    throw error;
  }
};

export const loginUser = async ({ email, password }: LoginInput): Promise<AuthResult> => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { ok: false, status: 401, message: "Invalid credentials" };
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return { ok: false, status: 401, message: "Invalid credentials" };
  }

  if (!user.isActive) {
    return { ok: false, status: 403, message: "Account is inactive" };
  }

  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };

  return { ok: true, user: safeUser, token: signToken(user.id, user.role) };
};
