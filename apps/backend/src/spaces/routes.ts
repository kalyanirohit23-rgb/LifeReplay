import { Router } from "express";
import type { Role } from "@lifereplay/shared";
import { prisma } from "../db.js";
import { requireAuth, currentUserId } from "../auth/middleware.js";
import { asyncHandler } from "../utils/http.js";
import { requireCapability } from "../memories/access.js";

export const spacesRouter = Router();
spacesRouter.use(requireAuth);

// Spaces the caller belongs to, with their role and a memory count.
spacesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const memberships = await prisma.membership.findMany({
      where: { userId },
      include: { space: { include: { _count: { select: { memories: true } } } } },
      orderBy: { createdAt: "asc" },
    });
    res.json({
      items: memberships.map((m) => ({
        id: m.space.id,
        name: m.space.name,
        isPersonal: m.space.isPersonal,
        role: m.role as Role,
        memoryCount: m.space._count.memories,
      })),
    });
  }),
);

// Members of a space (requires membership). Foundation for family sharing (phase 3).
spacesRouter.get(
  "/:id/members",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    await requireCapability(userId, req.params.id, "memory:read");
    const members = await prisma.membership.findMany({
      where: { spaceId: req.params.id },
      include: { user: true },
    });
    res.json({
      items: members.map((m) => ({
        userId: m.userId,
        email: m.user.email,
        displayName: m.user.displayName,
        role: m.role as Role,
      })),
    });
  }),
);
