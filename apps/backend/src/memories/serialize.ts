import type { MediaAsset, Memory, MediaType } from "@lifereplay/shared";
import type { MediaAsset as DbMediaAsset, Memory as DbMemory } from "@prisma/client";
import { getStorage } from "../media/storage.js";

export function parseTags(tags: string): string[] {
  return tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function serializeTags(tags: string[] | undefined): string {
  if (!tags) return "";
  return [...new Set(tags.map((t) => t.trim()).filter(Boolean))].join(",");
}

export function serializeMedia(asset: DbMediaAsset): MediaAsset {
  const storage = getStorage();
  return {
    id: asset.id,
    memoryId: asset.memoryId,
    type: asset.type as MediaType,
    url: storage.publicUrl(asset.storageKey),
    thumbnailUrl: asset.thumbnailKey ? storage.publicUrl(asset.thumbnailKey) : null,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    width: asset.width,
    height: asset.height,
    durationSeconds: asset.durationSeconds,
    extractedText: asset.extractedText,
    createdAt: asset.createdAt.toISOString(),
  };
}

export function serializeMemory(memory: DbMemory & { media?: DbMediaAsset[] }): Memory {
  return {
    id: memory.id,
    ownerId: memory.createdById,
    title: memory.title,
    description: memory.description,
    occurredAt: memory.occurredAt.toISOString(),
    location: memory.location,
    tags: parseTags(memory.tags),
    media: (memory.media ?? []).map(serializeMedia),
    createdAt: memory.createdAt.toISOString(),
    updatedAt: memory.updatedAt.toISOString(),
  };
}
