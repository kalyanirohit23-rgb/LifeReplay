import type { AIProvider, EmbedResult } from "./provider.js";

interface OpenAIEmbeddingResponse {
  data: { embedding: number[] }[];
}

interface OpenAIChatResponse {
  choices: { message: { content: string } }[];
}

// Minimal OpenAI client using fetch — avoids adding a heavy SDK dependency.
export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

  constructor(
    private readonly apiKey: string,
    private readonly embeddingModel: string,
    private readonly chatModel: string,
  ) {
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is required when AI_PROVIDER=openai");
    }
  }

  async embed(text: string): Promise<EmbedResult> {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: this.embeddingModel, input: text }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI embeddings failed: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as OpenAIEmbeddingResponse;
    return { model: this.embeddingModel, vector: json.data[0].embedding };
  }

  async complete(prompt: string, context: string): Promise<string> {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content:
              "You are LifeReplay's memory assistant. Only use the provided context. " +
              "Never invent facts that are not present in the context.",
          },
          { role: "user", content: `${prompt}\n\nContext:\n${context}` },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI chat failed: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as OpenAIChatResponse;
    return json.choices[0]?.message?.content ?? "";
  }
}
