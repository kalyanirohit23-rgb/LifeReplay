import type {
  AuthResponse,
  CreateMemoryInput,
  MediaAsset,
  Memory,
  Paginated,
  SearchResult,
  UpdateMemoryInput,
} from "@lifereplay/shared";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

const TOKEN_KEY = "lifereplay.token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiClientError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${BASE_URL}/api${path}`, { ...init, headers });
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(res.status, data?.message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export interface SpaceSummary {
  id: string;
  name: string;
  isPersonal: boolean;
  role: "OWNER" | "EDITOR" | "VIEWER";
  memoryCount: number;
}

export const api = {
  register: (input: { email: string; password: string; displayName: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(input) }),

  login: (input: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(input) }),

  me: () => request<AuthResponse["user"]>("/auth/me"),

  listSpaces: () => request<{ items: SpaceSummary[] }>("/spaces"),

  listMemories: (params: { cursor?: string; limit?: number; tag?: string } = {}) => {
    const q = new URLSearchParams();
    if (params.cursor) q.set("cursor", params.cursor);
    if (params.limit) q.set("limit", String(params.limit));
    if (params.tag) q.set("tag", params.tag);
    const qs = q.toString();
    return request<Paginated<Memory>>(`/memories${qs ? `?${qs}` : ""}`);
  },

  searchMemories: (query: string) =>
    request<{ items: SearchResult[] }>(`/memories/search?q=${encodeURIComponent(query)}`),

  getMemory: (id: string) => request<Memory>(`/memories/${id}`),

  createMemory: (input: CreateMemoryInput) =>
    request<Memory>("/memories", { method: "POST", body: JSON.stringify(input) }),

  updateMemory: (id: string, input: UpdateMemoryInput) =>
    request<Memory>(`/memories/${id}`, { method: "PATCH", body: JSON.stringify(input) }),

  deleteMemory: (id: string) => request<void>(`/memories/${id}`, { method: "DELETE" }),

  uploadMedia: (memoryId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<MediaAsset>(`/memories/${memoryId}/media`, { method: "POST", body: form });
  },
};
