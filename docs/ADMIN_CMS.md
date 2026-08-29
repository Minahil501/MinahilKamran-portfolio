# Admin Panel / CMS

## Access

`/admin` → if unauthenticated, redirected to `/admin/login`. Login posts to `/api/v1/auth/login`; on success, access token kept in memory (React context) + refresh token in an httpOnly, secure, `SameSite=strict` cookie. The frontend guard is UX-only — the real gate is backend-side JWT validation on every admin API call (see `SECURITY.md`). No public sign-up flow exists; the single admin account is created via a one-time seed script (`backend/scripts/create_admin.py`), never a public endpoint.

## Navigation structure

```
Dashboard          — overview metrics + quick links + recent activity
Content
  Projects
  Experience
  Research (Publications)
  Certifications
  Achievements
  Timeline
  Skills
  Education
  Leadership & Community  (leadership / ambassadorship / volunteering, filterable)
  Recommendations
Site
  About & Hero        — singleton form
  Social Links
  Resume               — upload/replace, view current
  Site Settings         — contact email, theme default, maintenance mode
  Media Library          — all uploaded assets, filterable, delete/replace
Account
  Change Password
  Logout
```

Sidebar groups mirror this structure; each "Content" item opens a list view (DataTable) → detail/edit (CrudForm) → create (same CrudForm, empty).

## Dashboard overview

Per §33, shows live counts (via `/api/v1/stats` admin variant, which includes unpublished counts too): Projects (published/total), Publications, Experiences, Certifications, Timeline Events, Skills, Achievements, Leadership Roles, pending Contact Messages, pending Recommendations (submitted but not yet approved/published — if the owner adds a private "pending" intake path later; for now recommendations are entered directly by the owner). Two light charts: **Content by category** (bar) and **Content added over time** (small line/sparkline) — both meet the "communicate something meaningful" bar (they answer "what do I have a lot of" and "am I keeping this updated") rather than being decorative.

## Generic CRUD pattern

Every content type's list/edit UI is generated from a small **resource config** rather than hand-built per type:

```ts
// admin/config/projects.config.ts (illustrative)
export const projectsConfig: ResourceConfig<Project> = {
  resource: "projects",
  label: "Projects",
  columns: [
    { key: "cover_image", type: "image", label: "" },
    { key: "name", type: "text", label: "Name", sortable: true },
    { key: "category", type: "badge", label: "Category" },
    { key: "tier", type: "badge", label: "Tier" },
    { key: "is_published", type: "status", label: "Status" },
    { key: "updated_at", type: "date", label: "Updated", sortable: true },
  ],
  filters: [
    { key: "category_id", type: "select", optionsSource: "project-categories" },
    { key: "tier", type: "select", options: ["featured","supporting","archive"] },
    { key: "project_type", type: "select", options: ["professional","course","experiment"] },
    { key: "is_published", type: "boolean" },
  ],
  formSections: [
    { title: "Basics", fields: ["name","tagline","category_id","domain","project_type","year_start","year_end"] },
    { title: "Story", fields: ["problem_statement","solution","description_markdown","features","results_metrics"] },
    { title: "Links", fields: ["github_url","live_demo_url","documentation_url","video_url"] },
    { title: "Media", fields: ["cover_image_media_id","gallery"] },
    { title: "Relations", fields: ["technology_ids","tag_ids","related_research_ids","related_experience_ids","team_members"] },
    { title: "Visibility", fields: ["is_domain_project","is_featured","tier","display_order","is_published"] },
  ],
};
```

`DataTable` renders list+filter+sort+paginate from `columns`/`filters`; `CrudForm` renders the create/edit form from `formSections`, mapping each field key to the right control (text, markdown editor, select, multi-select, date, image picker, dynamic list-of-strings for `features`, dynamic key/value list for `results_metrics`, repeatable group for `team_members`). Every other resource (Experience, Publications, Certifications, Achievements, Timeline, Skills, Education, Leadership, Recommendations) gets its own config file following the same shape — this is what keeps 15+ CRUD screens consistent and maintainable instead of 15+ bespoke React forms.

## Field types used (not everything is a text box, per §23)

Text, Textarea, Markdown/RichText, Select (enum), MultiSelect (tags/technologies/relations), Date/DateRange, Boolean toggle, Number, URL (validated), Image picker (opens MediaPicker → Cloudinary), Gallery (multi-image, reorderable), Dynamic string list (features), Dynamic key-value list (results/metrics), Repeatable group (team members, responsibilities/achievements sub-items, publication authors).

## Publish / feature / order controls

Every list row has quick-action toggles (published/unpublished, featured/unfeatured) via `PATCH` — no need to open the full form for a simple visibility flip. `display_order` is adjustable via drag-and-drop in the list view (persisted via a batch `PATCH /reorder` endpoint) for content types where manual ordering matters (Skills within a category, Timeline, Featured Projects).

## Media Library

Grid view of all `media` rows, filterable by type (image/pdf/video) and by associated entity. Upload flow: pick file(s) → frontend requests a signed upload from `/api/v1/media/sign-upload` → uploads directly to Cloudinary → on success, posts metadata to `/api/v1/media` → returned `media.id` is selected into whatever field (cover image, gallery, logo, certificate, resume) opened the picker. Deleting a media item that's still referenced elsewhere prompts a warning listing where it's used (queried via `associated_entity_type/id`, plus a reference check across FK columns) before allowing deletion.

## Draft/publish workflow

`is_published` defaults to `false` on create — new content is a draft until the owner explicitly publishes, so a half-filled project never accidentally appears live. Admin list views default to showing all statuses with a clear status pill; public site never has a way to preview unpublished content by URL guessing (enforced backend-side, see `SECURITY.md`), so if the owner wants a "preview," that's a future enhancement (a signed preview link), not part of this initial build.

## Contact messages

A simple inbox view (`/admin` → not in main content nav, reachable from Dashboard's "pending messages" card) listing `contact_messages`, mark-as-read, no reply-from-admin feature in v1 (owner replies via their own email using the submitted address).

## Extensibility toward multi-role (future, not built now)

`admin_users.role` exists as an enum with a single value today (`admin`). Because every admin route already goes through a single `get_current_admin_user` dependency, adding a second role later (e.g. `editor` with reduced permissions) means extending that dependency's checks, not rearchitecting routers — this is what "keep the architecture extensible if future roles are needed" (§26) means in practice here.
