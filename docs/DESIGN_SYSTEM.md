# Design System

## Direction

"High-end professional portfolio, not a template." Techy/modern but restrained: precise typography, generous whitespace, purposeful motion, one confident accent color rather than a rainbow of gradients. Think more "well-funded developer-tool product site" than "student portfolio template." Real design references/colors will be supplied by the owner later and adapted into these tokens — the system below is the placeholder default so the build is usable end-to-end immediately.

## Tone keywords
Precise · Confident · Technical · Uncluttered · Credible. Avoid: glassmorphism overload, excessive gradients, more than one decorative animation per viewport, neon/cliché "AI" purple-blue gradients used as a crutch.

## Color tokens (placeholder — swap via CSS variables when brand colors arrive)

```css
:root {
  /* Neutrals — near-black/near-white, not pure, for a premium feel */
  --color-bg: #0a0a0f;              /* dark mode base */
  --color-bg-elevated: #121218;
  --color-bg-light: #fafafa;         /* light mode base */
  --color-bg-light-elevated: #ffffff;
  --color-text-primary: #f2f2f5;
  --color-text-secondary: #a1a1aa;
  --color-text-primary-light: #16161a;
  --color-text-secondary-light: #52525b;
  --color-border: rgba(255,255,255,0.08);
  --color-border-light: rgba(0,0,0,0.08);

  /* Single confident accent — electric indigo, used sparingly */
  --color-accent: #6366f1;
  --color-accent-hover: #818cf8;
  --color-accent-contrast: #ffffff;

  /* Semantic (tier system + status, used lightly) */
  --color-featured: #f59e0b;   /* amber — marks Featured/Domain content */
  --color-success: #22c55e;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;

  /* Category accents (timeline/tag chips only, muted, not primary UI color) */
  --cat-education: #38bdf8;
  --cat-experience: #6366f1;
  --cat-research: #a78bfa;
  --cat-project: #34d399;
  --cat-leadership: #f472b6;
  --cat-achievement: #f59e0b;
  --cat-certification: #22d3ee;
  --cat-volunteering: #fb923c;
}
```

Dark mode is the default (techy/modern, and most flattering for code/project screenshots); light mode is fully supported via the same token set flipped, toggle persisted client-side (in-memory/cookie, not localStorage per artifact rules — for the real app, a cookie is fine since this isn't an artifact).

## Typography

- **Display/headings**: a geometric-technical sans with character — e.g. `"Space Grotesk"` (or `"General Sans"`) for hero/section headings — gives the "techy" edge without looking like a coding font gimmick.
- **Body**: `"Inter"` — the most legible, neutral workhorse for long-form bio/description/admin UI text.
- **Code/mono accents**: `"JetBrains Mono"` used sparingly — technology chips, stat labels, timeline dates — to reinforce the technical identity without turning the whole site into a terminal pastiche.

Type scale (fluid via `clamp()`): `text-xs 12px → text-6xl 64px`, base body `16px/1.6`. Headings tight leading (`1.1–1.2`), generous letter-spacing reduction on large display sizes.

## Spacing & layout

- 8px base unit spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- Max content width `1280px` for text-heavy pages, `1440px` for project grids; generous side padding on mobile (`20px` min).
- Section vertical rhythm: consistent large gaps between homepage sections (96–160px desktop) so each section reads as a distinct "chapter," reinforcing the narrative-arc goal from `PROJECT_OVERVIEW.md`.

## Component system (high level — full inventory built incrementally)

**Primitives** (`components/ui/`): Button (primary/secondary/ghost/link), Badge/Chip (category + tier), Card (base elevated surface), Tabs, Modal/Dialog, Tooltip, Input/Textarea/Select/DatePicker/MultiSelect/FileUpload (admin forms), Skeleton (loading states), EmptyState.

**Public composite components**: Hero, StatTile/StatsGrid, SectionHeader (eyebrow + title + optional description, reused on every section for consistency), ProjectCard (compact) / ProjectFeaturedCard (large, image-forward) / ProjectDetailLayout, TimelineItem/TimelineRail, PublicationCard, ExperienceCard, CertificationCard/CertificationGrid, AchievementCard, TestimonialCard/TestimonialCarousel, SkillBadge/SkillCategoryGroup, ContactForm.

**Admin composite components**: AdminShell (sidebar + topbar + breadcrumbs), DataTable (generic: columns config, sort, paginate, row actions), CrudForm (generic: field-schema-driven form renderer), MediaPicker/MediaLibraryGrid, StatCard (dashboard overview), ConfirmDialog (delete confirmation), StatusToggle (published/featured pills), RichTextEditor (markdown, for bio/description fields), TagMultiSelect (for technologies/tags).

Using **generic, config-driven** `DataTable`/`CrudForm` components (column/field defined per-resource as a small config object, not a hand-built form per resource) is a deliberate choice — with 15+ CRUD resources, hand-building each admin form would both bloat the codebase and violate the "no duplicated logic" principle from the spec.

## Motion / animation principles

Animations should earn their place — reinforce hierarchy and guide attention, never decorate for its own sake.

- **Entrance**: subtle fade + 12–16px upward slide on scroll-into-view for section content (`Framer Motion` `whileInView`), staggered by ~60–80ms for grids/lists. One consistent easing curve site-wide (`cubic-bezier(0.16, 1, 0.3, 1)` — a confident "ease-out-expo" feel).
- **Hero**: an explicit exception to the one-animation default — a layered technical-atmosphere background (crossing blurred fog glows, a panning grid mesh, a perspective floor grid, falling rain streaks), all transform/opacity/background-position driven so it stays GPU-cheap. Not repeated elsewhere on the site.
- **Timeline**: the interactive centerpiece (see below) — progress rail fills as the user scrolls, nodes animate in, category filter transitions animate list reflow (`layout` prop in Framer Motion).
- **Cards**: gentle lift + border-glow on hover (`translateY(-4px)`, accent-tinted shadow), no rotation/tilt gimmicks.
- **Page transitions**: fast, minimal — cross-fade between routes (~150–200ms), no full-page wipes.
- **Reduced motion**: `prefers-reduced-motion` respected globally — entrance animations collapse to opacity-only, no slide/scale.
- **Performance rule**: animate `transform`/`opacity` only; never animate `width`/`height`/`top`/`left` directly (layout thrash). Chart/graph reveals animate once on first view, not on every re-render.

## Iconography
`lucide-react` (clean, consistent stroke-based icon set that pairs well with Inter/Space Grotesk) for UI icons; technology logos come from an icon CDN (`simple-icons` via CDN or bundled SVGs) referenced per-technology in the `technologies.icon_media_id`/slug.

## Dark/light mode
Both supported, dark is default. Implemented via a `data-theme` attribute on `<html>` + CSS variables (not Tailwind's class-based dark mode alone) so the same token set drives both React and any raw CSS/chart theming consistently.

## Accessibility baseline
Semantic HTML landmarks (`nav`, `main`, `header`, `footer`, `section` with `aria-label`s), color contrast ≥ WCAG AA against both bg tokens, visible focus states (accent-colored outline, never `outline: none` without replacement), all interactive elements keyboard-reachable, form fields properly labeled, images require `alt_text` (enforced as a required field on `media` uploads used in content-facing contexts), motion respects `prefers-reduced-motion`.

## Charts (see also §20 of the brief)
Only used where they communicate something real: Projects-by-domain distribution, Technologies frequency across projects, Certifications-over-time, Timeline density. Chart styling follows the `dataviz` skill/system for consistent, accessible categorical and sequential palettes derived from the tokens above — not decorative default chart-library colors. No proficiency-percentage charts (spec explicitly forbids fabricated percentages).
