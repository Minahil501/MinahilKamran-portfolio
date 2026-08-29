# Project Overview

## What this is

A premium, database-driven personal portfolio + CMS for a Computer Science / AI-ML professional. It has two faces built on one shared backend and schema:

1. **Public portfolio** (`/`) — a polished, recruiter/researcher-facing site telling the story of the owner's technical journey: who they are, what they've built, researched, worked on, led, and achieved.
2. **Private admin CMS** (`/admin`) — a fully authenticated dashboard where the owner manages every piece of that content (projects, experience, research, certifications, timeline, skills, etc.) without ever touching source code.

Both are powered by one FastAPI backend and one PostgreSQL database. Nothing on the public site is hard-coded content — everything comes from the database via the API, except purely structural UI (layout, nav chrome, design system).

## Who it's for

- **Recruiters / hiring managers** — need to quickly gauge seniority, domain focus (AI/ML, GenAI, full-stack), and see proof (projects, experience, certs) without digging.
- **Researchers / academic collaborators** — need publications, research areas, and contribution details presented credibly.
- **Fellow engineers / collaborators** — want to see real project depth: architecture, problem/solution framing, code links, live demos.
- **The owner (admin)** — needs a CMS that scales to a *large and growing* body of content without becoming a maintenance burden, and without ever redeploying code to add a project or certificate.

## Core content principle: Featured → Supporting → Archive

The owner has a large volume of heterogeneous content (flagship AI/ML builds, course assignments, 50+ certifications, small experiments). Treating all of it as equally important would bury the strongest work. Every major content type therefore carries a **tier**:

- **Featured / Domain** — the strongest, most professionally relevant work. Shown prominently on the homepage and given full detail pages (e.g. Green Guard, StudyMate AI, Munafa, top publications, top experience).
- **Supporting** — solid, relevant work that matters but isn't flagship (most real-world side projects, most certifications, most experiences). Shown in normal listing/archive views.
- **Archive** — course projects, small experiments, older/lower-signal items. Available for a visitor who wants to explore the *complete* journey, reachable via a dedicated "Course Projects" / "All Projects" archive with search and filters, but never competing with Featured content for homepage real estate.

This tiering is a **field on the content**, not a hard-coded UI decision — the admin sets `featured` / `is_domain_project` / `tier` flags per item, and the frontend renders accordingly. This is the single most important UX rule for this project: **never let breadth drown out depth.**

## What the site communicates (the narrative arc)

Who I am → What I've built → What I've researched → Where I've worked → What I've learned → What I've achieved → How I've grown.

The homepage is structured to walk a visitor through that arc quickly (Hero → Stats → About → Featured Projects → Journey Timeline teaser → Research/Experience teasers → Skills → Testimonials → Contact), while deep-dive pages (`/projects`, `/research`, `/experience`, `/certifications`, `/timeline`, etc.) hold the full depth for visitors who want it.

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 14 (App Router) + TypeScript + Tailwind CSS** | SSR/ISR for SEO on a content-heavy public site, file-based routing scales well to many content types, React Server Components reduce client JS, image optimization built-in. |
| Animation | **Framer Motion** + **Lenis** (smooth scroll) | Industry standard for React, scroll-linked and layout animations for the timeline/cards without hand-rolled complexity. |
| Backend | **FastAPI (Python 3.11+)** | Async, automatic OpenAPI docs, first-class Pydantic validation, clean dependency-injection auth model, fast to extend with many CRUD resources. |
| Database | **PostgreSQL (Supabase-hosted) + pgvector** | Relational integrity across many linked entities (projects ↔ technologies ↔ skills ↔ timeline ↔ experience ↔ research), plus native vector similarity search for the RAG feature — one database, no separate vector store to run. |
| ORM / migrations | **SQLAlchemy 2.0 (async) + Alembic** | Explicit schema, versioned migrations, no magic. |
| Auth | **JWT (access + refresh) + Argon2id password hashing** | Stateless API auth suited to a decoupled frontend/backend; single stored admin account, no open registration endpoint. |
| RAG / retrieval | **pgvector cosine search + `BAAI/bge-small-en-v1.5`** (Hugging Face Inference) | Retrieval-tuned, asymmetric embedding model (distinct query vs. passage prompting) — content is embedded once per CMS write and re-searched per job-description query, no separate vector DB to run. |
| LLM generation | **Groq (`qwen/qwen3.6-27b`)** | Fast, free-tier-friendly inference for the tailored summary + cover letter, grounded strictly in the retrieved matches — never given free rein to invent claims. |
| Media storage | **Cloudinary (free tier)** | No-cost image/PDF hosting with built-in transformations/optimization (resize, format conversion), avoids storing binaries in Postgres or paying for S3 out of the gate. |
| Frontend hosting | **Vercel** — live | Native Next.js support, previews, edge caching, generous free tier. |
| Backend + DB hosting | **Render (backend) + Supabase (DB)** — live | Render, not Railway (which dropped its free tier) — see `DEPLOYMENT.md` for the live URLs and full reasoning. |

See `ARCHITECTURE.md` for how these fit together, `DATABASE.md` for the schema, and `DEPLOYMENT.md` for environment-by-environment setup.

## The RAG-powered Resume Tailor / Fit Scanner

Beyond the portfolio-as-content-site, the flagship interactive feature (`/fit-scanner`) demonstrates the same RAG techniques the owner writes about: paste a job description and the backend embeds it, runs a pgvector cosine-similarity search across four independently indexed content types (Projects, Skills — split into tool/tech vs. soft-skill pools, Experience, Certifications), and sends only the real, scored matches to an LLM to generate a tailored summary and a humble-tone cover letter. Every score shown is a real cosine-similarity percentage, never fabricated; a per-category donut chart replaces any single blended "fit score" so the breakdown stays honest. The RAG index is kept in sync automatically — creating, editing, or deleting any Project/Skill/Experience/Certification in the admin CMS re-embeds it in the background.

## Explicit non-goals

- Not a page-builder / drag-and-drop CMS — content is structured (typed fields per entity), not freeform blocks. This keeps the public design consistent and prevents the admin from accidentally breaking layout.
- Not multi-tenant / multi-role (yet) — single admin user. The auth system is designed so roles could be added later without a rewrite.
- Not fabricating content — every seeded value in this build is a clearly-labeled placeholder until the owner supplies real content via the admin panel.

## Current status

See `ROADMAP.md` for the phase-by-phase build plan and live status.
