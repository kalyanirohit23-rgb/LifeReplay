import type { Capability, Role } from "@lifereplay/shared";
import { roleCan } from "@lifereplay/shared";
import { prisma } from "../db.js";
import { forbidden, notFound } from "../utils/http.js";

// Returns the caller's role within a space, or null if they are not a member.
export async function getRole(userId: string, spaceId: string): Promise<Role | null> {
  const membership = await prisma.membership.findUnique({
    where: { spaceId_userId: { spaceId, userId } },
  });
  return (membership?.role as Role) ?? null;
}

export async function requireCapability(
  userId: string,
  spaceId: string,
  capability: Capability,
): Promise<Role> {
  const role = await getRole(userId, spaceId);
  if (!role) throw notFound("Space not found");
  if (!roleCan(role, capability)) {
    throw forbidden(`Your role (${role}) cannot perform ${capability}`);
  }
  return role;
}

// Resolves the caller's personal space — the default target for new memories.
export async function getPersonalSpaceId(userId: string): Promise<string> {
  const membership = await prisma.membership.findFirst({
    where: { userId, space: { isPersonal: true } },
    orderBy: { createdAt: "asc" },
  });
  if (!membership) throw notFound("Personal space not found");
  return membership.spaceId;
}

// Space ids the caller can read from.
export async function readableSpaceIds(userId: string): Promise<string[]> {
  const memberships = await prisma.membership.findMany({ where: { userId } });
  return memberships.map((m) => m.spaceId);
}
