import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigins: (process.env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret: required("JWT_SECRET", "dev-only-change-me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  storage: {
    driver: (process.env.STORAGE_DRIVER ?? "local") as "local" | "s3",
    dir: process.env.STORAGE_DIR ?? "./storage",
    publicBaseUrl: process.env.PUBLIC_BASE_URL ?? "http://localhost:4000",
  },
  ai: {
    provider: (process.env.AI_PROVIDER ?? "stub") as "stub" | "openai",
    openaiApiKey: process.env.OPENAI_API_KEY ?? "",
    embeddingModel: process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small",
    chatModel: process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini",
  },
  isProduction: process.env.NODE_ENV === "production",
};

export type Config = typeof config;
