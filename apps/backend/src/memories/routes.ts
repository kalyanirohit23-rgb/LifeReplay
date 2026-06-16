import { Router } from "express";
import { z } from "zod";
import type { Memory, Paginated, SearchResult } from "@lifereplay/shared";
import { prisma } from "../db.js";
import { requireAuth, currentUserId } from "../auth/middleware.js";
import { asyncHandler, badRequest, notFound } from "../utils/http.js";
import {
  getPersonalSpaceId,
  readableSpaceIds,
  requireCapability,
} from "./access.js";
import { serializeMemory, serializeTags } from "./serialize.js";
import { reindexMemory } from "./embeddings.js";
import { cosineSimilarity, getAIProvider } from "../ai/index.js";

export const memoriesRouter = Router();
memoriesRouter.use(requireAuth);

const createSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(10_000).optional().nullable(),
  occurredAt: z.string().datetime({ offset: true }).or(z.string().date()),
  location: z.string().max(200).optional().nullable(),
  tags: z.array(z.string()).optional(),
  spaceId: z.string().optional(),
});

const updateSchema = createSchema.partial();

// List memories the caller can read, newest first, with cursor pagination (phase 7).
memoriesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    const cursor = typeof req.query.cursor === "string" ? req.query.cursor : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
    const spaceId = typeof req.query.spaceId === "string" ? req.query.spaceId : undefined;

    const spaceIds = spaceId ? [spaceId] : await readableSpaceIds(userId);
    if (spaceId) await requireCapability(userId, spaceId, "memory:read");

    const where = {
      spaceId: { in: spaceIds },
      ...(tag ? { tags: { contains: tag } } : {}),
    };

    const rows = await prisma.memory.findMany({
      where,
      include: { media: true },
      orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit).map(serializeMemory);
    const total = await prisma.memory.count({ where });
    const body: Paginated<Memory> = {
      items,
      nextCursor: hasMore ? rows[limit - 1].id : null,
      total,
    };
    res.json(body);
  }),
);

// Semantic search over readable memories (phase 2).
memoriesRouter.get(
  "/search",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q) throw badRequest("Query parameter 'q' is required");
    const limit = Math.min(Number(req.query.limit ?? 10), 50);

    const spaceIds = await readableSpaceIds(userId);
    const { vector } = await getAIProvider().embed(q);

    const embeddings = await prisma.memoryEmbedding.findMany({
      where: { memory: { spaceId: { in: spaceIds } } },
    });

    const scored = embeddings
      .map((e) => ({
        memoryId: e.memoryId,
        score: cosineSimilarity(vector, JSON.parse(e.vector) as number[]),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    const memories = await prisma.memory.findMany({
      where: { id: { in: scored.map((s) => s.memoryId) } },
      include: { media: true },
    });
    const byId = new Map(memories.map((m) => [m.id, m]));

    const results: SearchResult[] = scored
      .map((s) => {
        const m = byId.get(s.memoryId);
        return m ? { memory: serializeMemory(m), score: s.score } : null;
      })
      .filter((r): r is SearchResult => r !== null);

    res.json({ items: results });
  }),
);

memoriesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const memory = await prisma.memory.findUnique({
      where: { id: req.params.id },
      include: { media: true },
    });
    if (!memory) throw notFound("Memory not found");
    await requireCapability(userId, memory.spaceId, "memory:read");
    res.json(serializeMemory(memory));
  }),
);

memoriesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) throw badRequest("Invalid memory", parsed.error.flatten());
    const data = parsed.data;

    const spaceId = data.spaceId ?? (await getPersonalSpaceId(userId));
    await requireCapability(userId, spaceId, "memory:write");

    const memory = await prisma.memory.create({
      data: {
        spaceId,
        createdById: userId,
        title: data.title,
        description: data.description ?? null,
        occurredAt: new Date(data.occurredAt),
        location: data.location ?? null,
        tags: serializeTags(data.tags),
      },
      include: { media: true },
    });

    await reindexMemory(memory);
    res.status(201).json(serializeMemory(memory));
  }),
);

memoriesRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) throw badRequest("Invalid memory", parsed.error.flatten());
    const data = parsed.data;

    const existing = await prisma.memory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw notFound("Memory not found");
    await requireCapability(userId, existing.spaceId, "memory:write");

    const memory = await prisma.memory.update({
      where: { id: existing.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.occurredAt !== undefined ? { occurredAt: new Date(data.occurredAt) } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.tags !== undefined ? { tags: serializeTags(data.tags) } : {}),
      },
      include: { media: true },
    });

    await reindexMemory(memory);
    res.json(serializeMemory(memory));
  }),
);

memoriesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    const existing = await prisma.memory.findUnique({ where: { id: req.params.id } });
    if (!existing) throw notFound("Memory not found");
    await requireCapability(userId, existing.spaceId, "memory:delete");
    await prisma.memory.delete({ where: { id: existing.id } });
    res.status(204).end();
  }),
);
