// Shared domain types and API contracts for LifeReplay.
// Consumed by both the backend (@lifereplay/backend) and web client (@lifereplay/web).

export type Role = "OWNER" | "EDITOR" | "VIEWER";

export type MediaType = "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT";

export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface MediaAsset {
  id: string;
  memoryId: string;
  type: MediaType;
  url: string;
  thumbnailUrl: string | null;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  // OCR / transcription text extracted from the asset (phase 8).
  extractedText: string | null;
  createdAt: string;
}

export interface Memory {
  id: string;
  ownerId: string;
  title: string;
  description: string | null;
  // ISO date the memory took place (distinct from createdAt).
  occurredAt: string;
  location: string | null;
  tags: string[];
  media: MediaAsset[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemoryInput {
  title: string;
  description?: string | null;
  occurredAt: string;
  location?: string | null;
  tags?: string[];
}

export type UpdateMemoryInput = Partial<CreateMemoryInput>;

export interface SearchResult {
  memory: Memory;
  // Cosine similarity score (0..1) when semantic search is used (phase 2).
  score: number;
}

export interface Paginated<T> {
  items: T[];
  // Opaque cursor for infinite scroll (phase 7); null when no more pages.
  nextCursor: string | null;
  total: number;
}

export interface ApiError {
  error: string;
  message: string;
  details?: unknown;
}

export const ROLES: Role[] = ["OWNER", "EDITOR", "VIEWER"];

export const MEDIA_TYPES: MediaType[] = ["IMAGE", "VIDEO", "AUDIO", "DOCUMENT"];

// Capability matrix used by both client and server for authorization (phase 3 & 10).
export type Capability = "memory:read" | "memory:write" | "memory:delete" | "member:manage";

export const ROLE_CAPABILITIES: Record<Role, Capability[]> = {
  OWNER: ["memory:read", "memory:write", "memory:delete", "member:manage"],
  EDITOR: ["memory:read", "memory:write"],
  VIEWER: ["memory:read"],
};

export function roleCan(role: Role, capability: Capability): boolean {
  return ROLE_CAPABILITIES[role].includes(capability);
}
