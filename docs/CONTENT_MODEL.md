# Content Model & Information Hierarchy

This doc answers: given a large, growing, heterogeneous body of content, how is it organized so the site stays legible? It's the connective tissue between `DATABASE.md` (what's stored) and the actual page structure (what's shown where).

## The tiering system (the core answer to §35)

Three tiers, one shared vocabulary across content types:

1. **Featured** — homepage-visible, full detail treatment, hand-picked by the owner (`is_featured = true`, and for projects specifically `tier = 'featured'`/`is_domain_project = true`). Kept intentionally small (roughly 3–6 items per content type) — featuring everything defeats the purpose.
2. **Supporting** — the normal population of a content type; visible in that type's dedicated listing page (`/experience`, `/certifications`, etc.) with full detail available, just not promoted to the homepage.
3. **Archive** — lower-signal or high-volume content (course projects, expired/minor certs, small experiments) — reachable, searchable, filterable, but kept out of primary navigation emphasis and never mixed into Featured/Supporting grids.

This tiering is **per content type**, decided by the owner via a field in the admin form (a toggle/select, not a separate content type) — so "Course Project" is a `project_type` value on the same `projects` table, not a fork of the schema.

## Projects: the trickiest case, resolved

Projects specifically need three distinct experiences per §7–9 of the brief:

| Page | Backing query | Purpose |
|---|---|---|
| Homepage "Featured Work" | `projects` where `tier='featured'` (small curated set, e.g. Green Guard, StudyMate AI, Munafa) | Immediate proof of strongest domain work |
| `/projects` (Complete CS Journey / All Projects archive) | `projects` where `project_type IN ('professional','experiment')`, full search/filter/sort UI | Full breadth for a visitor who wants to dig in |
| `/projects?type=course` (Course/Academic Projects) | `projects` where `project_type='course'` | Coursework, clearly separated, with course-specific metadata (course name, semester) shown |

One underlying table, one detail-page template (`/projects/[slug]`), three filtered entry points. This avoids duplicating the project schema/UI three times while still satisfying "don't mix flagship work with coursework."

## Certifications: featured → view all, per §13

- Homepage/About area shows a small `is_featured=true` set (e.g. top 4–6: AWS, a flagship GenAI cert, etc.) as a compact strip.
- `/certifications` is the full, searchable/filterable archive (by category, by issuer, by year) — this is where all 50+ badges live, in a dense grid, not overwhelming the homepage.

## Leadership, Ambassadorship & Volunteering: unified table, filterable UI

Decision (per the owner's request in §12 to let UX decide): **one table (`leadership_roles`) with a `role_kind` enum**, presented as a single "Leadership & Community" page with a category filter (Leadership / Ambassadorship / Volunteering), rather than three separate schemas/pages. Rationale: these entries share the exact same shape (org, role, dates, description, responsibilities, achievements, logo) and in the owner's actual history likely overlap conceptually (e.g. an IEEE role could read as both leadership and community) — a single filterable list avoids arbitrary categorization fights and is easier to maintain than three near-identical CRUD screens. The homepage/timeline still labels each entry by its specific kind for clarity.

## The Timeline vs. everything else

The timeline (`timeline_events`) is **not** a raw feed of every row in every table — it's a **curated narrative layer** that the owner explicitly populates (own admin section), optionally linking to a `project`/`experience`/`publication` for "see full detail." This is why `timeline_events` is its own table rather than a computed union of all other tables: a union would force *everything* (every course project, every minor cert) into the story, which the brief explicitly says to avoid. The owner curates ~15-30 milestone entries; that curation *is* the content strategy for this section.

## Research vs. Projects

A publication can reference a related project (`publications.related_project_id`) and vice versa (`project_related_research`), so a flagship AI project with a paper behind it (e.g. a RAG system that became a submission) shows up coherently in both places without duplicating the write-up — the project page focuses on engineering/build details, the publication page focuses on the academic contribution/abstract/venue.

## Skills: curated display vs. linking taxonomy

As noted in `DATABASE.md`, `skills` (curated, shown in the Skills section, with optional level/years/featured) is deliberately separate from `technologies` (the lightweight tag used across projects/experience/publications for filtering). This means adding "used FastAPI in a course project" doesn't automatically clutter the polished Skills section — the owner curates which technologies graduate to a displayed "skill." No fabricated proficiency percentages (per explicit instruction) — level is shown as a discrete label (Familiar/Proficient/Advanced/Expert) only where the owner chooses to set one, and years/projects-using-it are used as the credible evidence instead of an arbitrary bar chart.

## Homepage composition (ties tiers to page structure)

1. Hero
2. Quick Stats (computed)
3. About (short)
4. Featured/Domain Projects (tier=featured only, ~3-6)
5. Skills (curated, categorized)
6. Journey Timeline (teaser — most recent/featured N nodes, "View full timeline" → `/timeline`)
7. Research highlights (featured publications, small)
8. Experience highlights (featured experiences, small)
9. Certifications strip (featured only) + "View all"
10. Testimonials (featured/approved only)
11. Contact

Every "highlights"/"strip" section on the homepage links to its full dedicated page — the homepage is a curated trailer, the dedicated pages are the full archive. This is the mechanism that lets the site "handle a large and growing amount of content without becoming cluttered" (§1) while still being complete for a visitor who wants depth.

## Category taxonomies (concrete starting values, extensible via admin)

- **Project categories**: AI/ML, Generative AI, Full-Stack, Frontend, UI/UX, Data/BI, Cloud, Course, Experiment, Other.
- **Project domains** (for the Featured/Domain filter specifically): AI/ML, GenAI/LLM/RAG, Computer Vision, Data Science, Cloud/AI Deployment, Full-Stack AI Applications.
- **Skill categories**: AI/ML, Generative AI, Development, Data, Cloud, Programming Languages.
- **Timeline categories**: Education, Experience, Research, Project, Leadership, Achievement, Certification, Volunteering, Other.
- **Achievement categories**: Award, Funding, Competition, Publication Milestone, Mentoring Milestone, Cloud Badge Milestone, Other.

All taxonomies are DB-backed (`project_categories`, enums for the rest) and manageable/extensible from the admin, not hard-coded in frontend components — adding a new category is a CMS action, not a code change.
