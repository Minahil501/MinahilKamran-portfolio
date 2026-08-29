# Minahil Kamran — Portfolio + CMS

A database-driven personal portfolio and admin CMS, with a Retrieval-Augmented Generation feature at its center: paste a job description and get back the most relevant projects, skills, experience, and certifications — matched by pgvector cosine similarity, then summarized into a tailored fit summary and cover letter by an LLM.

**Live**: https://minahilkamran-portfolio.vercel.app/
**API**: https://minahilkamran-portfolio.onrender.com/api/v1

## Features

- Full public portfolio — hero, stats, about, skills, featured projects, project archive with search/filter, research, experience, timeline, certifications, achievements, education, leadership, testimonials, contact form.
- Admin CMS — create/edit/delete every content type from `/admin`, no code changes or redeploys needed. Cloudinary-backed media library, resume upload, social links, site settings.
- **Resume Tailor / Fit Scanner** (`/fit-scanner`) — paste a job description and get:
  - pgvector cosine-similarity search across four content types: Projects, Skills (split into tools/tech vs. soft skills), Experience, Certifications
  - a per-category donut chart of match strength (no single blended "fit score")
  - an LLM-generated summary and cover letter, grounded only in the retrieved matches
  - a printable A4 cover letter and one-click resume download
  - content is re-embedded automatically whenever it's edited in the CMS, so search results never go stale

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Backend | FastAPI, SQLAlchemy 2.0 (async), Alembic, Pydantic |
| Database | PostgreSQL (Supabase) with the pgvector extension |
| RAG | pgvector cosine search + `BAAI/bge-small-en-v1.5` (Hugging Face Inference) |
| LLM | Groq (`qwen/qwen3.6-27b`) |
| Auth | JWT (access + refresh) + Argon2id |
| Media | Cloudinary |
| Hosting | Vercel (frontend) + Render (backend), both free tier |

## Structure

```
/docs        Architecture, database, API, design, content, admin, deployment, security docs, roadmap
/backend     FastAPI + SQLAlchemy + PostgreSQL API
/frontend    Next.js (App Router) + TypeScript + Tailwind public site + admin panel
```

## Documentation

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [API](docs/API.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [Content Model](docs/CONTENT_MODEL.md)
- [Admin CMS](docs/ADMIN_CMS.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Security](docs/SECURITY.md)
- [Roadmap](docs/ROADMAP.md)
- [One-pager (PDF)](docs/PROJECT_ONE_PAGER.pdf)

## Local development

```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # DATABASE_URL, JWT_SECRET_KEY, Cloudinary keys, HF_TOKEN, GROQ_API_KEY, ADMIN_EMAIL/PASSWORD
alembic upgrade head            # requires the pgvector extension enabled on the target database
python -m app.scripts.create_admin
python -m app.scripts.seed_placeholder_data   # optional — placeholder content for a demo-able site
python -m app.scripts.backfill_embeddings     # embeds existing content for RAG search
uvicorn app.main:app --reload --port 8002     # http://localhost:8002/api/v1/docs

# Frontend
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                     # http://localhost:3000
```

Log into `/admin` with the credentials from `ADMIN_EMAIL`/`ADMIN_PASSWORD`, then replace placeholder content with real content via the CMS.

`npm run build` runs a `prebuild` env check (`scripts/check-env.mjs`) that fails if `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_SITE_URL` aren't set — `next dev` is unaffected.

## Deployment

Vercel (frontend) and Render (backend) both auto-deploy from `main`. Full setup — env vars, platform configuration, CORS — is in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

A few operational notes:

- Local dev and production share the same Supabase database; there's no separate staging environment.
- Secrets are set independently in each platform's dashboard (Render, Vercel) and in local `.env` files — they're not synced automatically.
- Render's free tier spins down after 15 minutes of inactivity; the first request after that takes 30-60s to respond.
