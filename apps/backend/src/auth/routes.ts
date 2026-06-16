import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { AuthResponse, User } from "@lifereplay/shared";
import { prisma } from "../db.js";
import { signToken } from "./jwt.js";
import { requireAuth, currentUserId } from "./middleware.js";
import { asyncHandler, badRequest, conflict, unauthorized, notFound } from "../utils/http.js";

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().min(1).max(80),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function toUser(u: { id: string; email: string; displayName: string; createdAt: Date }): User {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    createdAt: u.createdAt.toISOString(),
  };
}

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) throw badRequest("Invalid registration", parsed.error.flatten());
    const { email, password, displayName } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw conflict("An account with that email already exists");

    const passwordHash = await bcrypt.hash(password, 10);

    // Create the user together with a personal space + owner membership.
    const user = await prisma.user.create({
      data: {
        email,
        displayName,
        passwordHash,
        memberships: {
          create: {
            role: "OWNER",
            space: { create: { name: `${displayName}'s Memories`, isPersonal: true } },
          },
        },
      },
    });

    const token = signToken({ sub: user.id, email: user.email });
    const body: AuthResponse = { token, user: toUser(user) };
    res.status(201).json(body);
  }),
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw badRequest("Invalid login", parsed.error.flatten());
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw unauthorized("Invalid email or password");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw unauthorized("Invalid email or password");

    const token = signToken({ sub: user.id, email: user.email });
    const body: AuthResponse = { token, user: toUser(user) };
    res.json(body);
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: currentUserId(req) } });
    if (!user) throw notFound("User not found");
    res.json(toUser(user));
  }),
);
