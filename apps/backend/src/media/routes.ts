import path from "node:path";
import { Router } from "express";
import multer from "multer";
import type { MediaType } from "@lifereplay/shared";
import { prisma } from "../db.js";
import { requireAuth, currentUserId } from "../auth/middleware.js";
import { asyncHandler, badRequest, notFound } from "../utils/http.js";
import { requireCapability } from "../memories/access.js";
import { serializeMedia } from "../memories/serialize.js";
import { getStorage } from "./storage.js";

// Mounted under /api — authenticated upload endpoints.
export const mediaUploadRouter = Router();
// Mounted at root — serves stored media at /media/*.
export const mediaServeRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB
});

function classify(mime: string): MediaType {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("video/")) return "VIDEO";
  if (mime.startsWith("audio/")) return "AUDIO";
  return "DOCUMENT";
}

// Upload a media asset and attach it to a memory.
mediaUploadRouter.post(
  "/memories/:id/media",
  requireAuth,
  upload.single("file"),
  asyncHandler(async (req, res) => {
    const userId = currentUserId(req);
    if (!req.file) throw badRequest("Expected a file field named 'file'");

    const memory = await prisma.memory.findUnique({ where: { id: req.params.id } });
    if (!memory) throw notFound("Memory not found");
    await requireCapability(userId, memory.spaceId, "memory:write");

    const storage = getStorage();
    const ext = path.extname(req.file.originalname) || "";
    const key = await storage.save(req.file.buffer, {
      ext,
      contentType: req.file.mimetype,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        memoryId: memory.id,
        type: classify(req.file.mimetype),
        storageKey: key,
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
      },
    });

    res.status(201).json(serializeMedia(asset));
  }),
);

// Public-ish read of stored media. In production this would be behind signed URLs
// or a CDN; for now access is by unguessable key (phase 10 will tighten this).
mediaServeRouter.get(
  "/media/*",
  asyncHandler(async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    const asset = await prisma.mediaAsset.findFirst({ where: { storageKey: key } });
    if (!asset) throw notFound("Media not found");
    const storage = getStorage();
    const buffer = await storage.read(key);
    res.setHeader("Content-Type", asset.mimeType);
    res.setHeader("Cache-Control", "private, max-age=86400");
    res.send(buffer);
  }),
);
