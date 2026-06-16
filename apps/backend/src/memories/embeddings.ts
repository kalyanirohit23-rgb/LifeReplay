import type { Memory as DbMemory } from "@prisma/client";
import { prisma } from "../db.js";
import { getAIProvider } from "../ai/index.js";

// Builds the text that represents a memory for embedding/semantic search.
export function memoryText(memory: Pick<DbMemory, "title" | "description" | "location" | "tags">): string {
  return [memory.title, memory.description, memory.location, memory.tags]
    .filter(Boolean)
    .join("\n");
}

// Computes and upserts the embedding for a memory (phase 2). Best-effort:
// failures are logged but do not block the write path.
export async function reindexMemory(memory: DbMemory): Promise<void> {
  try {
    const ai = getAIProvider();
    const { model, vector } = await ai.embed(memoryText(memory));
    await prisma.memoryEmbedding.upsert({
      where: { memoryId: memory.id },
      create: { memoryId: memory.id, model, vector: JSON.stringify(vector) },
      update: { model, vector: JSON.stringify(vector) },
    });
  } catch (err) {
    console.warn(`[embeddings] failed to index memory ${memory.id}:`, err);
  }
}
