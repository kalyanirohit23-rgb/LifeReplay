# LifeReplay

Capture, organize, and relive your life's memories — with AI.

LifeReplay is a full-stack app for storing memories (text, photos, video, audio),
browsing them on a timeline, searching them in natural language, and sharing them
with family. It is built to grow into the full feature set described in the
project roadmap (semantic search, family sharing, AI replay videos, Android
packaging, and more) without rebuilding the foundation.

---

## Monorepo layout

```
lifereplay/
├── apps/
│   ├── backend/        # Express + TypeScript API, Prisma ORM
│   └── web/            # React + Vite + TypeScript + Tailwind client
├── packages/
│   └── shared/         # Shared domain types & API contracts (used by both apps)
└── package.json        # npm workspaces root
```

## Architecture (Phase 1)

### Frontend — `apps/web`
- **React 18 + Vite + TypeScript**, styled with **Tailwind CSS**.
- **react-router-dom** for routing; auth state in a React context
  (`src/auth/AuthContext.tsx`) backed by a JWT in `localStorage`.
- A single typed API client (`src/api/client.ts`) wraps `fetch` and injects the
  bearer token. Types come from `@lifereplay/shared`, so the client and server
  never drift.
- Pages: Login/Register, Timeline (infinite scroll), Memory detail, New memory,
  Semantic search.
- The app is plain SPA + relative URLs, which makes it **Capacitor-ready** for the
  Android packaging phases.

### Backend — `apps/backend`
- **Express + TypeScript** organized by feature module (`auth`, `spaces`,
  `memories`, `media`), each exposing a router.
- **Prisma ORM**. Dev uses **SQLite** (zero-config); the schema is
  Postgres-compatible — switch the datasource `provider` and `DATABASE_URL` for
  production.
- **Auth:** email/password with `bcryptjs`, stateless **JWT** sessions.
- **Authorization:** role-based via a capability matrix in
  `@lifereplay/shared` (`ROLE_CAPABILITIES`), enforced by
  `apps/backend/src/memories/access.ts`.
- **Storage:** pluggable `StorageDriver` (`src/media/storage.ts`). A local
  filesystem driver ships today; S3/GCS can be added without touching call sites.
- **AI:** pluggable `AIProvider` interface (`src/ai/provider.ts`) with two
  implementations:
  - `stub` — deterministic, offline embeddings + summaries (no API key needed).
  - `openai` — real embeddings + chat via `fetch` when `AI_PROVIDER=openai`.

### Data model (Prisma)
- **User** — account + credentials.
- **Space** — a shared library of memories. Every user gets a personal space on
  signup; family sharing works by adding memberships to a space.
- **Membership** — links a user to a space with a role (`OWNER`/`EDITOR`/`VIEWER`).
- **Invitation** — pending invites to a space (foundation for Phase 3).
- **Memory** — a moment: title, description, date, location, tags, media.
- **MediaAsset** — an uploaded file (image/video/audio/document) with metadata
  and an `extractedText` column for OCR/transcription (Phase 8).
- **MemoryEmbedding** — vector embedding for semantic search (Phase 2). Stored as
  JSON for SQLite portability; migrate to `pgvector` on Postgres.
- **MemoryLink** — typed relationship between two memories (Phase 5).

### Request flow
```
web (fetch + JWT) ──/api──▶ Express router ──▶ access check (role/capability)
                                           └─▶ Prisma ──▶ SQLite/Postgres
                                           └─▶ AIProvider (embeddings/insights)
                                           └─▶ StorageDriver (media bytes)
media bytes served at /media/*
```

### API surface (current)
| Method | Path | Description |
| ------ | ---- | ----------- |
| POST | `/api/auth/register` | Create account (+ personal space) |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/spaces` | Spaces the caller belongs to |
| GET | `/api/spaces/:id/members` | Members of a space |
| GET | `/api/memories` | List memories (cursor pagination) |
| GET | `/api/memories/search?q=` | Semantic search |
| GET | `/api/memories/:id` | Get one memory |
| POST | `/api/memories` | Create a memory |
| PATCH | `/api/memories/:id` | Update a memory |
| DELETE | `/api/memories/:id` | Delete a memory |
| POST | `/api/memories/:id/media` | Upload media to a memory |
| GET | `/media/*` | Serve stored media |
| GET | `/health` | Health check |

---

## Getting started

### Prerequisites
- Node.js **>= 20**
- npm **>= 10**

### Install
```bash
npm install
```

### Configure
```bash
cp apps/backend/.env.example apps/backend/.env
# (optional) cp apps/web/.env.example apps/web/.env
```

### Initialize the database
```bash
npm run db:migrate      # create the SQLite schema
npm run db:seed         # optional: demo user + sample memories
```
Demo credentials after seeding: `demo@lifereplay.app` / `password123`.

### Run (two terminals or one)
```bash
npm run dev:backend     # http://localhost:4000
npm run dev:web         # http://localhost:5173
```
The web dev server proxies `/api` and `/media` to the backend.

### Build everything
```bash
npm run build
```

### Quality gates
```bash
npm run typecheck
npm run lint
npm run test
```

---

## Configuration reference (`apps/backend/.env`)

| Variable | Default | Notes |
| -------- | ------- | ----- |
| `DATABASE_URL` | `file:./dev.db` | SQLite for dev; Postgres URL for prod |
| `PORT` | `4000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed origins (`*` allowed) |
| `JWT_SECRET` | `dev-only-change-me` | **Change in production** |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `STORAGE_DRIVER` | `local` | `local` (S3 planned) |
| `STORAGE_DIR` | `./storage` | Local media directory |
| `PUBLIC_BASE_URL` | `http://localhost:4000` | Base for media URLs |
| `AI_PROVIDER` | `stub` | `stub` or `openai` |
| `OPENAI_API_KEY` | – | Required when `AI_PROVIDER=openai` |

---

## Roadmap

This foundation is designed so the remaining phases plug in without a rewrite:

1. ✅ **Architecture** — documented here; foundation implemented.
2. **Semantic search** — embeddings + cosine ranking are wired (`stub`/`openai`);
   migrate to `pgvector` for scale.
3. **Family sharing** — `Space`/`Membership`/`Invitation` models + role
   capabilities are in place; add invite flow + UI.
4. **AI replay videos** — `AIProvider.complete` provides narration; add a media
   compositor.
5. **Related memories** — `MemoryLink` model is ready; add linking UI + auto-suggest.
6. **AI insights** — built on stored memories only via `AIProvider`.
7. **Timeline upgrades** — infinite scroll shipped; add richer filters.
8. **Media handling** — `extractedText` column ready for OCR/transcription + thumbnails.
9. **Performance & caching**.
10. **Security hardening** — signed media URLs, rate limiting, stricter authz.
11. **Android via Capacitor**.
12. **Play Store release** — icons, splash, AAB, permissions.
13. **Testing** — Vitest configured; expand coverage per feature.
14. **Responsible refactors** — preserve backward compatibility.
15. **Final report** — changes, migrations, dependencies, build instructions.

Existing functionality is never removed; components are reused and backward
compatibility is maintained as the app grows.
