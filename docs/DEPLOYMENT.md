# Deployment

## Topology

| Component | Platform | Notes |
|---|---|---|
| Frontend (Next.js) | **Vercel** | Connect the `frontend/` directory as the project root (monorepo setting). Auto-deploys on push to `main`; preview deploys on PRs. |
| Backend (FastAPI) | **Render** | Deployed from `backend/Dockerfile`. Railway dropped its free tier (trial-credit-based now, not free long-term) — Render's free web service tier is the actual no-cost option. Trade-off: it spins down after 15 min idle, so the first request after a quiet spell takes ~30-60s to cold-start. |
| Database | **Supabase Postgres** | Ships with the `pgvector` extension available out of the box, which the Resume Tailor's similarity search requires — plain Railway/Render Postgres does **not** include it by default, so don't switch providers without confirming pgvector support first. The migration (`b54c6d834dbd_add_content_embeddings_table_for_rag.py`) runs `CREATE EXTENSION IF NOT EXISTS vector` itself, but that still needs the extension's files to be present on the server — Supabase has them, a bare Postgres image typically doesn't. |
| Media | **Cloudinary** (free tier) | No infra to manage; free tier (~25 credits/mo, ~25GB storage+bandwidth pooled) is generous for a portfolio's image/PDF volume. |

## Environments

- **Local development**: `docker-compose.yml` at repo root spins up Postgres locally; backend runs via `uvicorn app.main:app --reload`; frontend via `next dev`. `.env` files (gitignored) hold local secrets, `.env.example` documents required keys.
- **Production**: env vars set in Vercel dashboard (frontend) and Render dashboard (backend) — never committed.

## Required environment variables

**Backend (`backend/.env`)**
```
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/dbname
JWT_SECRET_KEY=<random 64+ char secret>
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30
JWT_REFRESH_TOKEN_EXPIRE_DAYS=14
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CORS_ORIGINS=https://yourdomain.com,http://localhost:3000
CONTACT_FORM_RECIPIENT_EMAIL=...
ENVIRONMENT=production
```

**Frontend (`frontend/.env.local`)**
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

No secret ever ships in frontend env vars beyond the public API base URL — all `NEXT_PUBLIC_*` vars are, by Next.js design, exposed to the browser, so nothing sensitive is prefixed that way (see `SECURITY.md`).

## Deploy steps (first-time)

1. Push repo to GitHub (private repo recommended while content/branding is still a placeholder).
2. **Database**: Supabase project already exists and is already the live `DATABASE_URL` — nothing new to create here.
3. **Backend**: new Render Web Service from the GitHub repo, root directory `backend/`, environment "Docker" (uses the existing `backend/Dockerfile`), set env vars above (critically `ENVIRONMENT=production`) → after first deploy, run `alembic upgrade head` via Render's shell/one-off job → run `scripts/create_admin.py` once, only if the admin user doesn't already exist (it does, on the existing Supabase DB — skip this if reusing that DB in production).
4. **Cloudinary**: already configured, reuse the same account/keys.
5. **Frontend**: new Vercel project from the same repo, root directory `frontend/`, set `NEXT_PUBLIC_API_URL` to the deployed Render backend URL and `NEXT_PUBLIC_SITE_URL` to the final Vercel domain, deploy.
6. Point custom domain (if any) at Vercel; set backend `CORS_ORIGINS` to match the final frontend domain.
7. Smoke-test: load public site, log into `/admin`, create a test project, confirm it appears publicly, delete the test project.

## CI/CD

GitHub Actions (`.github/workflows/`):
- `backend-ci.yml`: on PR — install deps, run `ruff`/lint, run `pytest`, run `alembic upgrade head` against a throwaway test DB to catch broken migrations.
- `frontend-ci.yml`: on PR — install deps, `tsc --noEmit`, `next lint`, `next build` (catches type/build errors before merge).
Deploys themselves are handled by Vercel's/Render's native GitHub integration (push-to-deploy), not a custom Actions deploy step, to keep this simple at solo-project scale.

## Scaling headroom (not built now, noted for later)
If traffic/content grows significantly: add a CDN/edge cache in front of public GET endpoints, move `/api/v1/stats` to a scheduled cache refresh instead of in-memory TTL, and consider read replicas — none of this is needed at initial portfolio scale and is intentionally deferred per "don't over-engineer" (§39).
