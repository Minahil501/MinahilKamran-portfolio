# Personal Professional Portfolio + CMS

A premium, database-driven personal portfolio and private admin CMS for a Computer Science / AI-ML professional — with a real Retrieval-Augmented Generation feature at its center: paste a job description and get back the owner's most relevant real projects, skills, experience, and certifications (via pgvector cosine search), plus a tailored summary and cover letter generated from that retrieved context by Groq. See `/docs` for full architecture, schema, API, design system, and roadmap documentation — start with `docs/PROJECT_OVERVIEW.md`.

## 🟢 Live

- **Site**: https://frontend-seven-gamma-62.vercel.app/
- **API**: https://minahilkamran-portfolio.onrender.com/api/v1
- Deployed entirely on free tiers — Vercel (frontend), Render (backend), Supabase (Postgres+pgvector), Cloudinary (media), Groq + Hugging Face (RAG). Zero cost.
- **Heads up**: Render's free tier spins down after 15 min of no traffic. The first request after a quiet spell takes 30-60s to wake it back up — normal, not a bug.
- Both Vercel and Render auto-deploy on every push to `main` on GitHub — no manual redeploy step needed for future changes.

## Structure

```
/docs        Architecture, database, API, design, content, admin, deployment, security docs, roadmap
/backend     FastAPI + SQLAlchemy + PostgreSQL API
/frontend    Next.js (App Router) + TypeScript + Tailwind public site + admin panel
```

## Quick links

- [Project Overview](docs/PROJECT_OVERVIEW.md) — what this is, who it's for, tech stack
- [Architecture](docs/ARCHITECTURE.md) — system design, folder structure, data flow
- [Database](docs/DATABASE.md) — full schema and relationships
- [API](docs/API.md) — route map and conventions
- [Design System](docs/DESIGN_SYSTEM.md) — tokens, typography, motion, components
- [Content Model](docs/CONTENT_MODEL.md) — Featured/Supporting/Archive hierarchy, taxonomy
- [Admin CMS](docs/ADMIN_CMS.md) — admin IA, CRUD pattern, media library
- [Deployment](docs/DEPLOYMENT.md) — Vercel + Render setup (live — see URLs above)
- [Security](docs/SECURITY.md) — auth, authorization, rate limiting
- [Roadmap](docs/ROADMAP.md) — phase-by-phase build plan and status
- [One-Pager (PDF)](docs/PROJECT_ONE_PAGER.pdf) — description, features, architecture, and tech stack on a single page

## Status

Live and running, not just written. The full public portfolio (hero, stats, about, skills, featured projects, full project archive with search/filter, research, experience, timeline, certifications, achievements, education, leadership, testimonials, contact form), the full admin CMS (generic list/create/edit for every resource, About/Social Links/Resume/Settings/Technologies-Tags/Media Library screens, Cloudinary media uploads, dashboard analytics), and the RAG-powered Resume Tailor / Fit Scanner (see below) are all built and have been exercised against a real Supabase Postgres database, real Cloudinary media, and real Groq/Hugging Face API calls. See `docs/ROADMAP.md` for full phase-by-phase status.

### Resume Tailor / Fit Scanner (`/fit-scanner`)

The centerpiece feature: paste any job description and the backend

1. embeds it (Hugging Face `BAAI/bge-small-en-v1.5`, asymmetric query-side prompting),
2. runs a pgvector cosine-similarity search across four independently embedded content types — Projects, Skills (split into tool/tech vs. soft-skill pools so neither crowds the other out), Experience, and Certifications,
3. sends the retrieved, real, scored matches to Groq (`qwen/qwen3.6-27b`) to generate a tailored summary and a humble-tone cover letter — grounded only in what was actually retrieved, never inventing claims,
4. returns everything to the frontend: matched items with real similarity scores (no fabricated single "fit score" — a per-category donut chart breaks down where the strongest signal came from), a downloadable/printable A4 cover letter with the owner's real contact links, and a "Show resume" link to the hosted PDF.

Every project/skill/experience/certification created or edited in the admin CMS is automatically re-embedded in the background (`app/rag/embedding_service.py`), so the RAG index never goes stale relative to the content.

## Local development

```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # fill in DATABASE_URL (Supabase or local Postgres with pgvector), JWT_SECRET_KEY,
                                 # Cloudinary keys, HF_TOKEN, GROQ_API_KEY, ADMIN_EMAIL/PASSWORD
alembic upgrade head            # requires the pgvector extension enabled on the target database
python -m app.scripts.create_admin
python -m app.scripts.seed_placeholder_data   # optional — populates clearly-labeled placeholder content so the site is demo-able immediately
python -m app.scripts.backfill_embeddings     # embeds existing Projects/Skills/Experience/Certifications for RAG search
uvicorn app.main:app --reload --port 8002     # http://localhost:8002/api/v1/docs

# Frontend
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                     # http://localhost:3000
```

Then log into `/admin` with the `ADMIN_EMAIL`/`ADMIN_PASSWORD` you set, and replace every `[PLACEHOLDER]` value with your real content — projects, bio, experience, certifications, resume, and brand colors (see `docs/DESIGN_SYSTEM.md` for where the color tokens live).

Note: `npm run build` (frontend) runs a `prebuild` check (`scripts/check-env.mjs`) that fails loudly if `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_SITE_URL` aren't set — set them in `.env.local` for a local production build, or in your hosting platform's project settings for a real deploy. `next dev` is unaffected.

## Deployment readiness

A full security/readiness pass has been done — see `docs/DEPLOYMENT.md` for the full deploy walkthrough, but as of this pass:

- **Rotated**: `JWT_SECRET_KEY` was found still set to the literal `.env.example` placeholder text — rotated to a real random secret. If you ever see `change-this-to-a-random-...` in a live `.env`, treat it as a live credential leak, not a TODO.
- **Fixed**: the RAG migration (`b54c6d834dbd_...`) now runs `CREATE EXTENSION IF NOT EXISTS vector` itself instead of assuming it's already enabled — a fresh database (Railway/Render/local Docker) would otherwise fail this migration silently.
- **Fixed**: `docker-compose.yml`'s local `db` service now uses `pgvector/pgvector:pg16` instead of plain `postgres:16-alpine`, which doesn't ship the extension.
- **Corrected**: `docs/DEPLOYMENT.md` recommended generic Railway/Render Postgres, which doesn't include pgvector by default — updated to Supabase, which is both what's actually configured and what actually supports it.
- **Verified**: `npm run build` (frontend) actually succeeds end-to-end — it never had before (only `next dev` had ever been run). Fixed 4 real bugs surfaced by finally running it: a Next.js 14.2.13 bug where a custom root `app/error.tsx` breaks the build without a `pages/_document.tsx` stub present, and three `possibly null` TypeScript errors on `useParams`/`useSearchParams`/`usePathname` in the admin panel.
- **Added**: `app/error.tsx`, static `icon.svg`/`apple-icon.png`/`opengraph-image.png`, `app/manifest.ts`, a `loading.tsx` for the public route group, and stronger security headers (`Strict-Transport-Security`, `X-Frame-Options`, `Permissions-Policy`) in `next.config.mjs`. No strict CSP yet — the codebase relies heavily on inline `style={{...}}` throughout public components, which a CSP without `unsafe-inline` style-src would break.
- **Known, accepted**: Groq's free tier caps at 200K tokens/day — real usage will hit it; the API now fails gracefully with a clear rate-limit message instead of a bare 500 (see `app/rag/clients.py`), but there's no fallback provider.

## Resuming work later

If you're picking this project back up after time away (you, or a future Claude session), here's the state of things and how to get back into it:

- **The site is live** at the URLs above — check those first before assuming anything's broken locally.
- **Local dev and production are separate.** Editing code and running `npm run dev` / `uvicorn --reload` locally does *not* touch the live site — you need to `git push` to `main` for Vercel/Render to pick up changes (both auto-deploy on push).
- **Where credentials live**: `backend/.env` (gitignored, local only) has the real Supabase/Cloudinary/Groq/HF/JWT values. The *same* values are duplicated into the Render dashboard's Environment tab (Render doesn't read your local `.env` — it needs its own copy set there). If you rotate any secret, update it in **both** places.
- **The database is shared** between local dev and production — both point at the same Supabase project. There's no separate "staging" DB. Be mindful when testing locally that you're touching the same live content shown on the deployed site (this is a deliberate simplicity trade-off at solo-portfolio scale, not an oversight).
- **Admin login**: `minahilkamran56@gmail.com` + the password generated during the deploy pass (saved outside this repo — check your password manager, not `.env`, since it was rotated to a random string and only shown once in chat).
- **If a build starts failing that wasn't failing before**: check `frontend/scripts/check-env.mjs` output first — it's usually a missing/renamed env var in Vercel's or Render's dashboard, not an actual code bug.
- **`docs/DEPLOYMENT.md`** has the full platform-by-platform reference (env var lists, CORS setup, etc.) if you need to redo any of this from scratch (e.g., migrating off Render's free tier, adding a custom domain).

## A note on verification

This has since moved well past the sandboxed, never-installed state it started in: the backend runs against a real Supabase Postgres instance with pgvector enabled, media is served from a real Cloudinary account, embeddings are generated via a real Hugging Face Inference call, and summaries/cover letters are generated via a real Groq call — all exercised repeatedly, including edge cases like Groq's daily token quota being hit (handled gracefully, see `app/rag/clients.py`) and a DNS-hijacking issue on the dev network (unrelated to the code, fixed at the OS network-settings level). The frontend production build (`npm run build`) has also now actually been run and passes clean. It's deployed to a real public URL (see **Live** above) — login, the RAG-powered Fit Scanner, and the admin CMS have all been verified working end-to-end on the actual production deployment, not just locally.
