# LifeReplay AI V2 — Product Requirements Document

## Original Problem Statement
User asked for a better version of LifeReplay AI (https://life-replay-a--kalyanirohit23.replit.app/), originally a Next.js + Supabase scaffold for "memory intelligence, storytelling, and career narrative generation." User chose defaults: React + FastAPI + MongoDB stack, GPT-5.2 (Emergent Universal LLM key), JWT email/password auth, cinematic dark luxury design.

## Vision
A cinematic vault for the moments that made you. Users write down memories (text + photo + mood + tags + date), build a timeline of their life, and converse with an AI that has "read" every memory they've ever saved.

## Architecture
- **Frontend**: React 19 + React Router + Tailwind + lucide-react + sonner (toasts) + framer-motion ready
- **Backend**: FastAPI + motor (async MongoDB) + bcrypt + pyjwt + emergentintegrations
- **AI**: GPT-5.2 via Emergent LLM key, streamed via Server-Sent Events
- **Auth**: JWT (30-day) in localStorage; bcrypt password hashing
- **Storage**: MongoDB collections — `users`, `memories`, `chat_sessions`

## Design System
- **Theme**: Nostalgic Cinematic (warm-tinted darks #0A0908 + amber gold #D4AF37)
- **Typography**: Cormorant Garamond (serif headings) + Outfit (body) + JetBrains Mono
- **Patterns**: Glassmorphism header on hero, Tetris bento grid for features, Control Room grid for dashboard, vertical timeline spine, mood-colored nodes

## Core Features Implemented (Jan 2026)
- ✅ Cinematic landing page (hero + bento features + how-it-works + pricing + CTA)
- ✅ JWT email/password auth (register, login, /me, logout)
- ✅ Memory CRUD: create with title/content/date/mood/tags/optional photo (base64)
- ✅ Timeline view grouped by year with glowing mood-colored nodes
- ✅ Dashboard with stats (memories, photos, AI conversations, mood range) + recent moments
- ✅ Memory detail view with inline edit + delete
- ✅ "Ask your life" — streaming GPT-5.2 chat with full memory context (RAG via system prompt)
- ✅ Search across title/content/tags
- ✅ Mobile bottom nav + desktop sidebar
- ✅ data-testid on every interactive element

## Personas
- **Sara, 34, Reflective Saver**: Writes weekly memories with photos, asks the AI "what shaped me last year"
- **Marco, 52, Legacy Keeper**: Building an archive for his children; values export & longevity
- **Aria, 23, Mood Mapper**: Quick-tag mood and reread peaceful moments when anxious

## Tech Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/memories`, `GET/PATCH/DELETE /api/memories/{id}`
- `GET /api/stats`
- `POST /api/search`
- `POST /api/ai/chat` (SSE), `GET /api/ai/sessions`, `GET /api/ai/sessions/{id}`

## Backlog (P0/P1/P2)
- **P1**: Voice notes (whisper-1 transcription)
- **P1**: Time capsule emails (schedule a memory to resurface)
- **P1**: Export to PDF book (Heirloom plan)
- **P2**: Multi-photo per memory + drag-drop
- **P2**: People graph (auto-extract names from content)
- **P2**: Razorpay billing (Heirloom plan)
- **P2**: Public read-only share links per memory
- **P2**: Mobile PWA + offline draft

## Testing Status
- Backend: 100% (iteration_1.json)
- Frontend: ~92% — chat SSE final session_id bug fixed post-test (Chat.jsx)
- No mocks. Real Mongo + real GPT-5.2 streaming verified.

## Landing Page V2 (Jan 2026 update)
- Cinematic auto-playing hero background video (Pexels CDN) with poster fallback
- Hero: floating glassmorphism parallax cards (Memories kept, Photos archived, AI insight) + social proof (10,000+ users, 4.9 stars)
- Featured-in logo bar (TechCrunch, Product Hunt, FutureTools, The Verge, WIRED)
- Interactive Product Showcase: tabbed mockups for Dashboard, AI Chat (animated stream), Timeline, Mobile
- "WOW" AI section with live-chat showcase + grounded-in-archive bullets
- Animated scroll timeline (2017→2026 milestones with whileInView reveal)
- Feature bento grid (4 pillars)
- Testimonials (3 cards)
- Pricing (Keeper free / Heirloom coming)
- FAQ accordion (5 questions, Framer Motion expand)
- Final CTA + footer
- Framer Motion staggered fade-ups throughout

## Waitlist + Admin + Real Screenshots (Jan 2026 — iter 2)
- **Backend**: `POST /api/waitlist` (public, idempotent, returns position #), `GET /api/admin/waitlist`, `GET /api/admin/waitlist/export` (CSV), `GET /api/admin/stats`. Admin role auto-promotion via `ADMIN_EMAIL` env on register + login backfill.
- **Frontend**: Global `WaitlistModal` listening to `window` events; 5 CTAs across landing (header, hero, pricing-Keeper, pricing-Heirloom, footer-final). Modal has success state with position #, duplicate-friendly "You're already on it" message, X close, fully a11y testids.
- **Admin page** at `/app/admin`: 4-card Operations grid (waitlist / users / memories / conversations), filterable waitlist table, one-click CSV export with timestamp.
- **Real product screenshots** captured from live UI (Dashboard, AI Chat, Timeline, Memory Archive) → `/app/frontend/public/screenshots/*.jpg`. Replaced synthetic mockups in Product Showcase tabs.
- **Seeded demo data**: 10 emotionally rich memories on `sara@lifereplay.app` (Lisbon, Goa, Kyoto, family, career milestones).
- **Test report**: `/app/test_reports/iteration_2.json` — 100% backend, 100% frontend.

## Last updated: Jan 2026
