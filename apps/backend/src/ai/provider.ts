// AI provider abstraction. All AI-powered features (semantic search, insights,
// replay narration) depend only on this interface so providers are swappable.

export interface EmbedResult {
  model: string;
  vector: number[];
}

export interface AIProvider {
  readonly name: string;
  /** Produce an embedding vector for a piece of text (phase 2). */
  embed(text: string): Promise<EmbedResult>;
  /** Generate insights/narrative text from provided context (phases 4 & 6). */
  complete(prompt: string, context: string): Promise<string>;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
