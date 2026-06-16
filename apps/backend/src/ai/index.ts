import { config } from "../config.js";
import type { AIProvider } from "./provider.js";
import { StubAIProvider } from "./stub.js";
import { OpenAIProvider } from "./openai.js";

let provider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (provider) return provider;
  if (config.ai.provider === "openai") {
    provider = new OpenAIProvider(
      config.ai.openaiApiKey,
      config.ai.embeddingModel,
      config.ai.chatModel,
    );
  } else {
    provider = new StubAIProvider();
  }
  return provider;
}

export { cosineSimilarity } from "./provider.js";
export type { AIProvider, EmbedResult } from "./provider.js";
