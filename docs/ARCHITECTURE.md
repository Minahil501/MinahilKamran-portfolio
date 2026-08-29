# Architecture

## System overview

```
┌─────────────────────────┐        HTTPS/JSON        ┌──────────────────────────┐
│   Next.js Frontend       │ ───────────────────────▶ │   FastAPI Backend         │
│   (Vercel)                │ ◀─────────────────────── │   (Render)                │
│                            │                          │                            │
│   - Public site (SSR/ISR) │                          │   - /api/v1/* REST API    │
│   - /admin SPA-ish panel  │                          │   - JWT auth              │
│   - React Query for data  │                          │   - SQLAlchemy ORM        │
└─────────────────────────┘                          └───────────┬──────────────┘
                                                                     │
                                              ┌──────────────────────┼──────────────────────┐
                                              ▼                                              ▼
                                   ┌─────────────────────┐                     ┌─────────────────────┐
                                   │  PostgreSQL           │                     │  Cloudinary           │
                                   │  (Supabase)           │                     │  (media/assets)       │
                                   └─────────────────────┘                     └─────────────────────┘
```

Two runtime consumers hit the same API:

- The **public site** fetches published content (server-side, cached/revalidated) — no auth required, read-only endpoints.
- The **admin panel** fetches everything (including drafts) and performs CRUD — every request carries a JWT, validated by backend middleware. The frontend hiding `/admin` is cosmetic only; the backend is the actual gate (see `SECURITY.md`).

## Backend architecture (FastAPI)

Layered, resource-oriented structure — one vertical slice per content type, sharing common infrastructure:

```
backend/
  app/
    core/            # config, security (jwt/hashing), rate limiting, exceptions
    db/               # session/engine setup, base model
    models/           # SQLAlchemy ORM models (one file per entity group)
    schemas/          # Pydantic request/response schemas (mirrors models/)
    repositories/      # DB query layer (CRUD helpers, filtering, pagination)
    services/          # business logic (e.g. stats aggregation, contact-form email)
    api/
      v1/
        routers/       # one router per resource, mounted under /api/v1
        deps.py        # shared dependencies (current_user, pagination, db session)
      router.py         # aggregates all v1 routers
    main.py             # app factory, middleware, CORS, startup
  alembic/               # migrations
  tests/
  requirements.txt
  .env.example
```

**Why this split:** `models` (what's stored) is kept separate from `schemas` (what's exposed over the API) so internal fields (password hashes, soft-delete flags) never leak into responses, and so create/update/response shapes can differ per endpoint (e.g. `ProjectCreate` vs `ProjectPublic` vs `ProjectAdminDetail`). `repositories` centralizes query logic (filtering, search, pagination) so it isn't duplicated across routers. `services` holds logic that isn't pure CRUD (stats computation for the impact section, contact form spam checks, resume URL resolution).

Every resource router follows the same shape:

```
GET    /api/v1/{resource}            # list, public sees published only, admin sees all + filters
GET    /api/v1/{resource}/{id|slug}   # detail
POST   /api/v1/{resource}             # admin only
PUT    /api/v1/{resource}/{id}        # admin only
PATCH  /api/v1/{resource}/{id}        # admin only (partial, e.g. toggle featured)
DELETE /api/v1/{resource}/{id}        # admin only
```

Public GETs filter to `is_published = true` at the query layer, never in the frontend — so there's no way to see unpublished content by guessing an ID.

## Frontend architecture (Next.js App Router)

```
frontend/
  app/
    (public)/                 # route group — public portfolio, shares public layout
      page.tsx                  # homepage
      about/
      skills/
      projects/                # full archive: search/filter/sort
        [slug]/
      featured-projects/        # or folded into /projects with a `?tier=featured` default view
      course-projects/
      research/
        [slug]/
      experience/
      timeline/
      certifications/
      achievements/
      education/
      leadership/                # unified leadership/ambassador/volunteer
      testimonials/
      contact/
      layout.tsx, loading.tsx, not-found.tsx
    (admin)/
      admin/
        login/
        dashboard/
        projects/  experience/  research/  certifications/  achievements/
        timeline/  skills/  education/  leadership/  recommendations/
        media/  settings/  social-links/  resume/
        layout.tsx                # auth guard + admin shell (sidebar/topbar)
    api/                          # Next.js route handlers used only as thin proxies where needed (e.g. auth cookie set)
  components/
    ui/                          # design-system primitives (Button, Card, Badge, Modal, Tabs...)
    public/                      # Hero, StatsGrid, Timeline, ProjectCard, PublicationCard...
    admin/                       # DataTable, CrudForm, FormField, MediaPicker, StatCard...
    charts/                      # thin wrappers around chart lib, used sparingly (see DESIGN_SYSTEM.md)
  lib/
    api-client.ts                 # typed fetch wrapper, attaches JWT for admin calls
    auth.ts                        # token storage/refresh helpers
    validators/                    # zod schemas shared by admin forms
    utils/
  types/                          # TypeScript types generated/mirrored from backend schemas
  styles/
  public/                         # static assets (favicon, og-image fallback)
```

**Rendering strategy:**

- Public pages use **Server Components + ISR** (`revalidate: 60`–`3600` depending on how often that content type changes) so pages are fast and SEO-friendly, but still reflect CMS edits within minutes without a redeploy. A manual "revalidate now" action is available from the admin (calls Next's on-demand revalidation API after a save).
- Interactive public bits (filters, timeline scroll interactions, animations) are Client Components nested inside server-rendered pages.
- The **admin panel** is fully client-rendered behind auth (no SEO concern, needs live interactivity) — data fetched with React Query for caching/optimistic updates on CRUD.

## Data flow example (the core requirement: no-code content updates)

1. Owner logs into `/admin`, opens **Projects → New**.
2. Fills the typed form (name, category, domain, tech multi-select, images via Cloudinary uploader, featured toggle, published toggle).
3. Submits → `POST /api/v1/projects` (JWT-authenticated) → row inserted in Postgres, media URLs already point to Cloudinary.
4. Owner sets `published = true`, `featured = true`.
5. Next visit to `/projects` (or the next ISR revalidation window) the new project appears automatically — zero code or redeploy involved.
6. Homepage "Quick Stats" project count is computed live from the same table (see `services/stats_service.py` design in `DATABASE.md` / `API.md`), so it increments automatically too.

## Authentication architecture

See `SECURITY.md` for full detail. Summary: JWT access token (short-lived, ~15–30 min) + refresh token (httpOnly cookie, longer-lived) issued at `/api/v1/auth/login`. Admin frontend routes are guarded client-side for UX (redirect to `/admin/login` if no valid session) **and** every mutating/admin-only API route is guarded server-side via a FastAPI dependency (`get_current_admin_user`) — this is the real boundary, not the frontend redirect.

## Media/storage architecture

Uploads go **browser → Cloudinary directly** using short-lived signed upload parameters issued by the backend (`POST /api/v1/media/sign-upload`, admin-only). The backend never proxies the binary — it just signs the request and, after Cloudinary responds, the frontend calls `POST /api/v1/media` to persist the resulting URL + metadata (public_id, resource_type, width/height, associated entity) in the `media` table. This keeps large binaries out of the backend process and out of Postgres entirely, and keeps Cloudinary credentials server-side only (the signature is generated with the API secret; the browser never sees it).

## Deployment topology

- **Frontend**: Vercel project pointed at `/frontend`, env vars for `NEXT_PUBLIC_API_URL`.
- **Backend**: Render service pointed at `/backend` (Dockerfile), env vars for `DATABASE_URL`, `JWT_SECRET_KEY`, `CLOUDINARY_*`, `CORS_ORIGINS`. Live at https://minahilkamran-portfolio.onrender.com — see `docs/DEPLOYMENT.md`.
- **Database**: managed Postgres instance on the same platform as the backend (co-located for latency).
- See `DEPLOYMENT.md` for full environment variable list and step-by-step setup.

## Why not a single Next.js full-stack app (API routes + Prisma)?

Considered and rejected for this project specifically: the spec calls for a large, evolving relational schema (15+ linked entities), strict server-side authorization semantics, and room to grow (rate limiting, background jobs like resume regeneration or stats caching later). FastAPI + SQLAlchemy gives more explicit control over validation, migrations, and auth than Next.js API routes + an ORM would, and keeps the frontend deployable purely as a static/ISR site. The tradeoff (two codebases/deploys instead of one) is worth it here; for a much smaller CMS, a single Next.js + Prisma app would have been the simpler choice.
