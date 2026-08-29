# Roadmap / Build Phases

Legend: ☐ not started · ▶ in progress · ✅ done

| Phase | Scope | Status |
|---|---|---|
| 1 | Architecture + documentation (this `/docs` set) | ✅ |
| 2 | Database schema + FastAPI backend foundation (models, Alembic, config, db session) | ✅ |
| 3 | Authentication + admin API security (JWT, Argon2, guards, rate limiting, CORS) | ✅ |
| 4 | Core CMS CRUD APIs (all resources, stats endpoint, contact endpoint) | ✅ |
| 5 | Frontend foundation (Next.js app scaffold, design tokens, layout, API client) | ✅ |
| 6 | Public portfolio pages (all sections from §2–20 of the brief) | ✅ |
| 7 | Admin dashboard UI (generic DataTable/CrudForm, all resource configs, dashboard overview) | ✅ |
| 8 | Media management (Cloudinary signed uploads, media library) | ✅ |
| 9 | Seed data (clearly-marked placeholders, later replaced with real content) + polish (animations, responsive pass, SEO/a11y) | ✅ |
| 10 | Deployment config (env templates, Docker, CI docs, Vercel/Render setup docs) + handoff | ✅ |
| 11 | RAG-powered Resume Tailor / Fit Scanner — pgvector search over Projects/Skills/Experience/Certifications, `BAAI/bge-small-en-v1.5` embeddings (auto-synced from the CMS), Groq-generated tailored summary + cover letter, per-category donut breakdown, resume view/download via Cloudinary | ✅ |
| 12 | Mobile/tablet responsiveness pass (hamburger nav, read-more truncation, carousel/card overflow fixes) + graceful Groq rate-limit error handling | ✅ |
| 13 | Production hardening — secret rotation, pgvector migration fix, `docker-compose.yml` fix, production build fixes, error/favicon/manifest/security-header basics | ✅ |
| 14 | Live deploy — frontend on Vercel, backend on Render, both auto-deploying from `main` | ✅ |

**Not yet built**: CI (no `.github/workflows/`, no automated lint/test gate on PRs), a `Content-Security-Policy` header (see `docs/SECURITY.md`), multi-admin/roles, a staging environment separate from production.

## Notes on sequencing

Backend (2→4) is built before frontend pages (6→7) so the admin/public UI has real endpoints to call rather than mocked data — avoids throwaway mock layers per "no duplicated logic." Frontend foundation (5) starts in parallel conceptually but is sequenced after backend auth (3) exists, since the admin shell needs a real login flow to build against.

## Definition of done per phase

- **Phase 2**: `alembic upgrade head` runs clean against a fresh Postgres DB; all tables from `DATABASE.md` exist; `docker-compose up` boots DB + backend locally.
- **Phase 3**: admin login works end-to-end (create admin via script → log in → receive JWT → call a protected route → 401 without token).
- **Phase 4**: every resource in `API.md`'s route map has working CRUD, covered by at least a smoke-test.
- **Phase 5**: Next.js app boots, design tokens/theme applied, shared layout renders, typed API client can hit the backend.
- **Phase 6**: every public section in the brief exists as a real page/component wired to real (placeholder) data — no hard-coded content that belongs in the CMS.
- **Phase 7**: every content type manageable end-to-end from `/admin` (create → appears/updates on public site without a redeploy).
- **Phase 8**: image/PDF upload works from the admin panel into Cloudinary, media library lists/deletes correctly.
- **Phase 9**: placeholder content populated across all sections so the site is demo-able top to bottom; Lighthouse pass on performance/accessibility/SEO; verified responsive at mobile/tablet/desktop breakpoints; reduced-motion respected.
- **Phase 10**: deployment docs are followable step-by-step to a live URL; `.env.example` complete; final walkthrough confirms the "add a project in admin → it appears publicly" loop works in production.

## Ongoing maintenance

Real content (projects, bio, certifications, resume) is entered via the admin panel, not by editing code. Brand colors and design tokens live in `DESIGN_SYSTEM.md` and are centralized, so visual changes don't require touching component logic.
