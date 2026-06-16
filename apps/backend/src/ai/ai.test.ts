import { describe, expect, it } from "vitest";
import { cosineSimilarity } from "./provider.js";
import { StubAIProvider } from "./stub.js";

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1);
  });

  it("returns 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0);
  });

  it("returns 0 for mismatched lengths", () => {
    expect(cosineSimilarity([1, 2], [1, 2, 3])).toBe(0);
  });
});

describe("StubAIProvider", () => {
  const provider = new StubAIProvider();

  it("produces deterministic embeddings", async () => {
    const a = await provider.embed("a sunny day at the beach");
    const b = await provider.embed("a sunny day at the beach");
    expect(a.vector).toEqual(b.vector);
  });

  it("ranks related text above unrelated text", async () => {
    const query = await provider.embed("family beach vacation");
    const related = await provider.embed("our family beach vacation last summer");
    const unrelated = await provider.embed("quarterly tax accounting spreadsheet");
    const relatedScore = cosineSimilarity(query.vector, related.vector);
    const unrelatedScore = cosineSimilarity(query.vector, unrelated.vector);
    expect(relatedScore).toBeGreaterThan(unrelatedScore);
  });
});
