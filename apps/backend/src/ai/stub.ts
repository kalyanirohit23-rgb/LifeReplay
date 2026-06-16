import { createHash } from "node:crypto";
import type { AIProvider, EmbedResult } from "./provider.js";

const STUB_DIM = 256;

// Deterministic, dependency-free embedding so semantic search works end-to-end
// without an external API key. Hashes tokens into a fixed-size bag-of-words vector.
function hashEmbed(text: string): number[] {
  const vector = new Array<number>(STUB_DIM).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  for (const token of tokens) {
    const digest = createHash("md5").update(token).digest();
    const index = digest.readUInt32BE(0) % STUB_DIM;
    vector[index] += 1;
  }
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (norm > 0) {
    for (let i = 0; i < vector.length; i++) vector[i] /= norm;
  }
  return vector;
}

export class StubAIProvider implements AIProvider {
  readonly name = "stub";

  async embed(text: string): Promise<EmbedResult> {
    return { model: "stub-hash-256", vector: hashEmbed(text) };
  }

  async complete(prompt: string, context: string): Promise<string> {
    // Offline summary: surface the most relevant context lines deterministically.
    const lines = context.split("\n").filter(Boolean).slice(0, 5);
    return [
      `LifeReplay AI (offline mode) — ${prompt}`,
      ...lines.map((l) => `• ${l}`),
      "Set AI_PROVIDER=openai with an API key for richer results.",
    ].join("\n");
  }
}
