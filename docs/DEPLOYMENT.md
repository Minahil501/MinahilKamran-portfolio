# Deployment

## Live

- **Frontend**: https://frontend-seven-gamma-62.vercel.app/
- **Backend**: https://minahilkamran-portfolio.onrender.com/api/v1
- **Repo**: https://github.com/Minahil501/MinahilKamran-portfolio (private)
- Both Vercel and Render auto-deploy on every push to `main`. There is no staging environment — local dev and production share the same Supabase database.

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

**Current live values** (as actually configured, for reference — see **Live** above for the URLs):
- Render: all backend vars above are set, `CORS_ORIGINS=https://frontend-seven-gamma-62.vercel.app,http://localhost:3000`, `ENVIRONMENT=production`.
- Vercel: `NEXT_PUBLIC_API_URL=https://minahilkamran-portfolio.onrender.com/api/v1`, `NEXT_PUBLIC_SITE_URL=https://frontend-seven-gamma-62.vercel.app`.
- These are duplicated by hand into each dashboard — `backend/.env` (local) is not read by Render. If a secret is rotated, update it in both places.

## Deploy steps (first-time — already done, kept for reference / redoing from scratch)

1. Push repo to GitHub (private repo recommended while content/branding is still a placeholder).
2. **Database**: Supabase project already exists and is already the live `DATABASE_URL` — nothing new to create here.
3. **Backend**: new Render Web Service from the GitHub repo, root directory `backend/`, environment "Docker" (uses the existing `backend/Dockerfile`), set env vars above (critically `ENVIRONMENT=production`) → after first deploy, run `alembic upgrade head` via Render's shell/one-off job → run `scripts/create_admin.py` once, only if the admin user doesn't already exist (it does, on the existing Supabase DB — skip this if reusing that DB in production).
4. **Cloudinary**: already configured, reuse the same account/keys.
5. **Frontend**: new Vercel project from the same repo, root directory `frontend/`, set `NEXT_PUBLIC_API_URL` to the deployed Render backend URL and `NEXT_PUBLIC_SITE_URL` to the final Vercel domain, deploy.
6. Point custom domain (if any) at Vercel; set backend `CORS_ORIGINS` to match the final frontend domain.
7. Smoke-test: load public site, log into `/admin`, create a test project, confirm it appears publicly, delete the test project.

Two real gotchas hit during the actual first deploy, worth knowing if redoing this from scratch:
- **Render**: if the build error is `failed to read dockerfile: open Dockerfile: no such file or directory`, the "Root Directory" field in the service's Settings wasn't actually saved as `backend` — set it explicitly, along with "Dockerfile Path" as `./Dockerfile`.
- **Vercel**: env vars saved with Type "Secret" can't later be changed to "Config" (Vercel locks that after saving) — functionally harmless for `NEXT_PUBLIC_*` vars (the value still gets built into the bundle either way), but if you want to fix it cosmetically, delete the variable and re-add it fresh as Config rather than trying to edit the type in place.

## Redeploying / rotating a secret later

- **Code changes**: just `git push` to `main` — both Vercel and Render auto-deploy.
- **Env var changes**: edit in the relevant dashboard (Render → Environment tab; Vercel → Settings → Environment Variables) and update the same value in local `backend/.env`/`frontend/.env.local` too so local dev stays in sync. Render auto-redeploys on env var save; Vercel needs a manual **Redeploy** from the Deployments tab after saving.
- **If a production build starts failing that wasn't failing before**: check `frontend/scripts/check-env.mjs`'s output in the build log first — "Build aborted: missing required env var(s)" means an env var went missing or got renamed in Vercel's dashboard, not a code regression.

## CI/CD

Not built. `.github/workflows/` doesn't exist in this repo — there's no automated lint/test/type-check gate on PRs. Deploys themselves are handled entirely by Vercel's/Render's native GitHub integration (push-to-`main`-triggers-deploy), which is live and working, but there's no pre-merge CI safety net yet. Worth adding (`backend-ci.yml`: ruff/pytest/alembic-dry-run; `frontend-ci.yml`: tsc/lint/build) if this repo starts taking PRs from anyone other than direct pushes to `main`.

## Scaling headroom (not built now, noted for later)
If traffic/content grows significantly: add a CDN/edge cache in front of public GET endpoints, move `/api/v1/stats` to a scheduled cache refresh instead of in-memory TTL, and consider read replicas — none of this is needed at initial portfolio scale and is intentionally deferred per "don't over-engineer" (§39).
