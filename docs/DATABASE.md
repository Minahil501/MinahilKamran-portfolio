# Database Schema (PostgreSQL)

Normalized relational schema. No single "portfolio" mega-table. Junction tables handle many-to-many relationships (projects↔technologies, projects↔skills, etc.). Every content entity shares a common set of CMS fields via convention (not literal inheritance, but consistent naming):

**Common CMS fields on every content entity:** `id (uuid, pk)`, `created_at`, `updated_at`, `is_published (bool, default false)`, `display_order (int, default 0)`, `slug (text, unique, where applicable)`.

**Common tiering fields where relevant (projects, certifications, achievements, experience, publications, recommendations):** `is_featured (bool)`. Projects additionally get `is_domain_project (bool)` and `tier (enum: featured | supporting | archive)` — see `CONTENT_MODEL.md` for how tier is used.

## Entity list

### `admin_users`
Single-admin now, extensible later.
- `id` (uuid, pk)
- `email` (unique)
- `password_hash` (Argon2id)
- `full_name`
- `role` (enum: `admin` — reserved for future roles)
- `is_active` (bool)
- `last_login_at`
- `created_at`

### `about_profile` (singleton — one row)
Drives Hero + About sections.
- `id`
- `full_name`, `headline` (professional title/positioning line)
- `short_intro` (hero value-prop, ~1-2 sentences)
- `bio_markdown` (About section long-form)
- `profile_image_media_id` (fk → media)
- `location`
- `years_experience_override` (nullable int — if null, can be computed from earliest experience/education date)
- `career_direction` (short line, e.g. "Building toward AI/ML Engineering")
- `resume_media_id` (fk → media, nullable)
- `meta_title`, `meta_description` (SEO defaults for homepage)
- `updated_at`

### `social_links`
- `id`, `platform` (enum: linkedin, github, twitter/x, email, other), `url`, `label`, `display_order`, `is_visible`

### `site_settings` (singleton, key-value-ish but typed)
- `id`, `contact_email`, `contact_form_enabled` (bool), `maintenance_mode` (bool), `analytics_id` (nullable), `og_image_media_id`, `theme_default` (enum: light/dark/system), `updated_at`

### `technologies` (shared taxonomy)
- `id`, `name` (unique), `slug`, `category` (enum: ai_ml, genai, dev, data, cloud, programming, other), `icon_media_id` (nullable), `website_url` (nullable)
Used by: projects, skills(optional link), experience, publications.

### `tags` (freeform, shared)
- `id`, `name` (unique), `slug`
Used by: projects (many-to-many `project_tags`).

### `project_categories`
- `id`, `name` (e.g. AI/ML, GenAI, Full-Stack, Data/BI, Cloud, UI/UX, Course, Other), `slug`, `description`

### `projects`
- `id`, `slug` (unique)
- `name`, `tagline` (short), `description_markdown` (full)
- `problem_statement`, `solution` (markdown, nullable — used for featured/domain projects)
- `features` (text[] or child table `project_features`)
- `results_metrics` (text[] or child table `project_results` — label/value pairs)
- `category_id` (fk → project_categories)
- `domain` (enum: ai_ml, genai_llm_rag, computer_vision, data_science, cloud_ai, full_stack, other)
- `project_type` (enum: professional, course, experiment) — drives which archive it shows in
- `course_name`, `semester_year` (nullable, only for `project_type = course`)
- `year_start`, `year_end` (nullable)
- `github_url`, `live_demo_url`, `documentation_url`, `video_url` (all nullable)
- `cover_image_media_id` (fk → media)
- `is_domain_project` (bool)
- `is_featured` (bool)
- `tier` (enum: featured | supporting | archive)
- `is_published` (bool), `display_order`
- `created_at`, `updated_at`

Junction/child tables:
- `project_technologies` (project_id, technology_id)
- `project_tags` (project_id, tag_id)
- `project_gallery` (project_id, media_id, caption, display_order)
- `project_team_members` (project_id, name, role, profile_url nullable) — lightweight, not a full user
- `project_related_research` (project_id, publication_id)
- `project_related_experience` (project_id, experience_id)

### `experiences`
- `id`, `slug`
- `organization`, `position`, `employment_type` (enum: full_time, part_time, internship, contract, research, other)
- `location`, `is_remote` (bool)
- `start_date`, `end_date` (nullable), `is_current` (bool)
- `description_markdown`, `responsibilities` (child table `experience_responsibilities`), `achievements` (child table `experience_achievements`)
- `organization_logo_media_id`, `external_url`
- `related_timeline_event_id` (fk, nullable)
- `is_featured`, `is_published`, `display_order`

Junction: `experience_technologies`, `experience_projects` (experience_id, project_id)

### `publications` (Research)
- `id`, `slug`
- `title`, `authors` (text[] or child table `publication_authors` with `is_owner` flag + order)
- `venue`, `venue_type` (enum: conference, journal, workshop, preprint, other)
- `publication_date`
- `abstract`
- `keywords` (text[])
- `my_contribution` (markdown)
- `research_area`
- `doi`, `paper_url`, `pdf_media_id`, `repository_url`
- `related_project_id` (fk, nullable)
- `cover_image_media_id`
- `is_featured`, `is_published`, `display_order`

Junction: `publication_technologies`

### `certifications`
- `id`, `slug`
- `name`, `issuing_organization`, `issue_date`, `expiry_date` (nullable)
- `credential_id`, `credential_url`
- `certificate_media_id` (image/PDF)
- `category` (enum: cloud, ai_ml, data, dev, other — extensible)
- `is_featured`, `is_published`, `display_order`

Junction: `certification_skills` (certification_id, skill_id)

### `achievements`
- `id`, `slug`
- `title`, `date`, `organization`
- `description_markdown`
- `image_media_id`, `proof_url`
- `category` (enum: award, funding, competition, publication_milestone, mentoring_milestone, cloud_badge_milestone, other)
- `metrics` (child table `achievement_metrics`: label/value, e.g. "Prize: $500")
- `is_featured`, `is_published`, `display_order`

### `education`
- `id`
- `institution`, `institution_logo_media_id`
- `degree`, `field_of_study`
- `start_date`, `end_date`
- `grade_display` (nullable text, e.g. "3.8/4.0" — owner controls whether to show it via `show_grade` bool)
- `description_markdown`
- `relevant_coursework` (text[])
- `external_url`
- `related_timeline_event_id` (nullable)
- `is_published`, `display_order`

Junction: `education_achievements` (education_id, achievement_id) — optional link, not required

### `skills`
- `id`, `name`, `slug`
- `category` (enum: ai_ml, genai, dev, data, cloud, programming, other) — mirrors `technologies.category` conceptually but skills are the *display* layer while `technologies` may be the *linking* layer; see note below
- `proficiency_level` (enum: familiar, proficient, advanced, expert — nullable, **no fabricated percentages**)
- `years_experience` (nullable numeric)
- `icon_media_id` (nullable)
- `is_featured`, `display_order`

Junction: `skill_projects` (skill_id, project_id) — powers "projects using this skill"

> Note on `skills` vs `technologies`: `technologies` is the lightweight tag used for filtering/linking across many entities (projects, experience, publications). `skills` is the richer, curated set shown in the Skills section with category/level/years. In practice `skills.slug` can align 1:1 with a `technologies.slug` where useful; they're kept as separate tables so the Skills section can be hand-curated (a project might use 15 `technologies` but the owner only wants 6 of those to appear as "skills").

### `timeline_events`
- `id`
- `title`, `organization` (nullable)
- `category` (enum: education, experience, research, project, leadership, achievement, certification, volunteering, other)
- `start_date`, `end_date` (nullable)
- `description_markdown`
- `image_media_id`, `logo_media_id`
- `external_url`
- `related_project_id`, `related_experience_id`, `related_publication_id` (all nullable fk)
- `technologies` (junction `timeline_event_technologies`)
- `is_featured`, `is_published`, `display_order`

### `leadership_roles` (unified: leadership / ambassadorship / volunteering)
- `id`
- `role_kind` (enum: leadership, ambassadorship, volunteering) — one table, filterable, per UX decision in `CONTENT_MODEL.md`
- `organization`, `role_title`
- `start_date`, `end_date`, `is_current`
- `description_markdown`, `responsibilities` (child table), `achievements` (child table)
- `logo_media_id`, `external_url`
- `related_timeline_event_id`
- `is_featured`, `is_published`, `display_order`

### `recommendations`
- `id`
- `person_name`, `person_position`, `person_organization`
- `person_image_media_id`
- `recommendation_text`
- `linkedin_url`
- `date_received`
- `relationship_context` (e.g. "Supervised me during X internship")
- `is_featured` (controls homepage carousel vs. full list), `is_published` (= "approved" — owner must explicitly publish), `display_order`

### `media`
Central asset registry — every `*_media_id` above references this table.
- `id`
- `cloudinary_public_id`, `cloudinary_url`, `resource_type` (image, pdf, video)
- `width`, `height` (nullable, images)
- `alt_text`
- `file_size_bytes`
- `uploaded_by_admin_id` (fk)
- `associated_entity_type`, `associated_entity_id` (nullable, informational — for the admin Media Library filter)
- `created_at`

### `contact_messages` (contact form submissions, not publicly readable)
- `id`, `name`, `email`, `subject`, `message`
- `is_read` (bool)
- `ip_address_hash` (for rate limiting/abuse tracking — hashed, not raw)
- `created_at`

## Relationships summary (ERD, textual)

```
projects ──┬── project_technologies ──── technologies
           ├── project_tags ───────────── tags
           ├── project_gallery ────────── media
           ├── cover_image_media_id ───── media
           ├── project_related_research ─ publications
           ├── project_related_experience  experiences
           └── project_team_members (inline)

experiences ── experience_technologies ── technologies
experiences ── experience_projects ─────── projects
experiences ── related_timeline_event_id ─ timeline_events

publications ── publication_technologies ─ technologies
publications ── related_project_id ──────── projects

certifications ── certification_skills ──── skills

timeline_events ── related_project_id / related_experience_id / related_publication_id
timeline_events ── timeline_event_technologies ── technologies

skills ── skill_projects ── projects

leadership_roles ── related_timeline_event_id ─ timeline_events
education ── related_timeline_event_id ──────── timeline_events

media ◀── referenced by nearly every entity via *_media_id fk
```

## Indexing notes
- `slug` columns: unique index, used for public detail-page routing.
- `is_published`, `is_featured`, `tier`, `category`/`domain` columns: btree indexes — these are the primary filter columns on both public listing pages and admin tables.
- `display_order`: used for manual ordering within a category; default sort is `display_order ASC, created_at DESC`.
- Full-text search (for the Projects archive "search" requirement): Postgres `tsvector` generated column over `name || tagline || description` on `projects`, GIN-indexed. Simple `ILIKE` fallback is acceptable at current content scale but the design should not preclude adding `tsvector` search later without a data migration (the generated column can be added non-destructively).

## Migrations
Alembic manages all schema changes. No manual DDL against production. Each phase of work that touches the schema ships its own migration file — see `ROADMAP.md`.
