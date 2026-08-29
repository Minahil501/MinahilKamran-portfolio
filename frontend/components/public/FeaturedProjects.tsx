"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import type { Project, Publication } from "@/types/content";

const EASE = [0.16, 1, 0.3, 1] as const;

// Scoped, self-contained palette for this section only — not the sitewide
// theme. Ice blue is the one accent: active tab, focused-card border, and
// the arrow buttons all key off --fw-highlight.
const FW_VARS: CSSProperties = {
  ["--fw-bg" as string]: "linear-gradient(to bottom, var(--color-bg), var(--color-bg-elevated))",
  ["--fw-panel" as string]: "#08181D",
  ["--fw-text" as string]: "#F2F7F7",
  ["--fw-body" as string]: "#9FB0B0",
  ["--fw-dim" as string]: "#5F7070",
  ["--fw-hairline" as string]: "rgba(231,237,237,.12)",
  ["--fw-highlight" as string]: "#8FB6CE",
};

type DeckItem = {
  id: string;
  kind: "project" | "publication";
  href: string;
  name: string;
  category: string;
  year: string;
  tagline: string;
  tech: string[];
  image: string | null;
};

const TABS = [
  { key: "ai_ml", label: "AI / ML" },
  { key: "frontend", label: "Frontend" },
  { key: "research", label: "Research" },
  { key: "ui_ux", label: "UI / UX" },
  { key: "course", label: "Coursework" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

// Below this many items there's no "next/previous" to speak of, so the
// section falls back to a plain centered row instead of a carousel.
const MIN_ITEMS_FOR_CAROUSEL = 3;

// Coverflow geometry. MAX_VISIBLE_OFFSET is how many neighbors show on each
// side of the focused card — offsets are computed circularly (see
// circularOffset below) so both sides always have something to show, even
// with the focused card sitting at the start or end of the list.
const MAX_VISIBLE_OFFSET = 2;
const CARD_SPACING_PX = 220;
const CARD_ROTATE_DEG = 30;

// Shortest signed distance from `center` to `i` going around a circle of the
// given length — e.g. with 5 items, index 0 is offset -1 (not -4) from index
// 4, because wrapping one step backward is shorter than four steps forward.
function circularOffset(i: number, center: number, length: number): number {
  let diff = i - center;
  const half = length / 2;
  if (diff > half) diff -= length;
  if (diff <= -half) diff += length;
  return diff;
}

function truncate(text: string, max: number): string {
  const clean = text.trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

function projectCategory(domain: string): string {
  if (["ai_ml", "genai_llm_rag", "computer_vision", "data_science", "cloud_ai"].includes(domain)) return "AI / ML";
  if (domain === "full_stack") return "Frontend";
  return "Other";
}

// Generic CS-concept tags (not named tools/frameworks/languages a recruiter
// would scan for) sort to the back of each project's tech list, so the
// first few chips — the only ones visible before the card truncates — are
// the actual named technologies.
const LOW_SIGNAL_TECH = new Set([
  "DSA",
  "Trees",
  "Stack",
  "Queue",
  "Linked List",
  "Trie",
  "Hash Maps",
  "Regression",
  "Classification",
  "Ensemble ML",
]);

function sortTechForDisplay(names: string[]): string[] {
  return [...names].sort((a, b) => {
    const aLow = LOW_SIGNAL_TECH.has(a.trim()) ? 1 : 0;
    const bLow = LOW_SIGNAL_TECH.has(b.trim()) ? 1 : 0;
    return aLow - bLow;
  });
}

function projectToDeckItem(p: Project): DeckItem {
  const year = p.year_start && p.year_end && p.year_start !== p.year_end ? `${p.year_start}–${p.year_end}` : p.year_start ? String(p.year_start) : "";
  return {
    id: p.id,
    kind: "project",
    href: `/projects/${p.slug}`,
    name: p.name,
    category: projectCategory(p.domain),
    year,
    tagline: truncate(p.solution || p.tagline, 220),
    tech: sortTechForDisplay(p.technologies.map((t) => t.name)),
    image: p.cover_image?.cloudinary_url ?? null,
  };
}

function publicationToDeckItem(p: Publication): DeckItem {
  return {
    id: p.id,
    kind: "publication",
    href: `/research/${p.slug}`,
    name: p.title,
    category: "Research",
    year: p.publication_date ? p.publication_date.slice(0, 4) : "",
    tagline: truncate(p.abstract || p.venue || "", 220),
    tech: sortTechForDisplay(p.technologies.map((t) => t.name)),
    image: p.cover_image?.cloudinary_url ?? null,
  };
}

function matchesTab(item: DeckItem, tab: TabKey, project: Project | null): boolean {
  if (tab === "research") return item.kind === "publication";
  if (item.kind === "publication") return false;
  if (tab === "course") return project?.project_type === "course";
  if (tab === "ai_ml") return item.category === "AI / ML";
  if (tab === "frontend") return item.category === "Frontend";
  if (tab === "ui_ux") return false; // no matching domain in the data model yet
  return false;
}

function ProjectCard({
  item,
  highlighted,
  onClick,
}: {
  item: DeckItem;
  highlighted: boolean;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className="group flex h-[550px] w-[min(360px,calc(100vw-48px))] flex-col overflow-hidden rounded-2xl border shadow-2xl transition-colors duration-300"
      style={{
        borderColor: highlighted ? "rgba(143,182,206,.5)" : "var(--fw-hairline)",
        backgroundColor: "var(--fw-panel)",
      }}
    >
      <div className="relative h-[220px] shrink-0 overflow-hidden" style={{ backgroundColor: "#0d2228" }}>
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt=""
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2">
            <ImageOff size={20} style={{ color: "var(--fw-dim)" }} aria-hidden="true" />
            <span className="text-xs font-semibold" style={{ color: "var(--fw-body)" }}>
              No preview yet
            </span>
          </div>
        )}
        {/* Fades the image into the panel's own background instead of
            cutting straight to it, so the image/text boundary disappears. */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{ background: "linear-gradient(to bottom, transparent, var(--fw-panel))" }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--fw-dim)" }}>
          {[item.year, item.category].filter(Boolean).join(" · ")}
        </p>
        <h3 className="text-lg font-bold leading-tight tracking-[-0.02em]" style={{ color: "var(--fw-text)" }}>
          {item.name}
        </h3>
        {item.tagline && (
          <p className="line-clamp-5 text-[13px] leading-[1.6]" style={{ color: "var(--fw-body)" }}>
            {item.tagline}
          </p>
        )}
        {item.tech.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {item.tech.slice(0, 6).map((name) => (
              <span
                key={name}
                className="rounded-[5px] border px-1.5 py-0.5 font-mono text-[9px]"
                style={{ borderColor: "var(--fw-hairline)", color: "var(--fw-body)" }}
              >
                {name}
              </span>
            ))}
            {item.tech.length > 6 && (
              <span
                className="rounded-[5px] border px-1.5 py-0.5 font-mono text-[9px]"
                style={{ borderColor: "var(--fw-hairline)", color: "var(--fw-dim)" }}
              >
                +{item.tech.length - 6}
              </span>
            )}
          </div>
        )}
        <span
          className="mt-1 inline-flex w-fit items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: "var(--fw-highlight)" }}
        >
          Open project
          <span className="inline-block transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5">
            ↗
          </span>
        </span>
      </div>
    </Link>
  );
}

const AUTO_ADVANCE_MS = 2000;

export function FeaturedProjects({ projects, publications }: { projects: Project[]; publications: Publication[] }) {
  const reducedMotion = useReducedMotion();
  const [tab, setTab] = useState<TabKey>("ai_ml");
  const [centerIndex, setCenterIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = isHovering;

  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const allItems = useMemo<DeckItem[]>(
    () => [...projects.map(projectToDeckItem), ...publications.map(publicationToDeckItem)],
    [projects, publications]
  );

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = { ai_ml: 0, frontend: 0, research: 0, ui_ux: 0, course: 0 };
    for (const item of allItems) {
      const project = item.kind === "project" ? projectById.get(item.id) ?? null : null;
      for (const t of TABS) if (matchesTab(item, t.key, project)) c[t.key]++;
    }
    return c;
  }, [allItems, projectById]);

  const filtered = useMemo(
    () => allItems.filter((item) => matchesTab(item, tab, item.kind === "project" ? projectById.get(item.id) ?? null : null)),
    [allItems, tab, projectById]
  );

  // Switching the filter starts the carousel on the lowest display_order
  // item (index 0 — projects/publications are fetched pre-sorted by it).
  // Safe to open dead-center-less since the carousel loops both ways.
  useEffect(() => {
    setCenterIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // Loops both directions — there's no "dead end", the frame always holds a
  // card and the next/previous one just takes the center position.
  function go(delta: number) {
    setCenterIndex((i) => (i + delta + filtered.length) % filtered.length);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  }

  const useCarousel = filtered.length >= MIN_ITEMS_FOR_CAROUSEL;

  // News-ticker-style auto-advance — loops back to the start after the last
  // card instead of stopping dead, pauses while the pointer is over the
  // carousel, and is skipped entirely under prefers-reduced-motion.
  useEffect(() => {
    if (!useCarousel || reducedMotion) return;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      setCenterIndex((i) => (i + 1) % filtered.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [useCarousel, reducedMotion, filtered.length]);

  return (
    <section id="featured-work" style={{ ...FW_VARS, background: "var(--fw-bg)" }}>
      <div className="container-content py-24" style={{ fontFamily: "var(--font-archivo), sans-serif" }}>
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 font-mono text-sm uppercase tracking-[0.2em]" style={{ color: "var(--fw-dim)" }}>
            Featured Work
          </p>
          <h2 className="text-3xl font-semibold sm:text-4xl" style={{ color: "var(--fw-text)" }}>
            Projects and research that define my focus
          </h2>
          <p className="mt-4 text-base" style={{ color: "var(--fw-body)" }}>
            Browse by area — each item links out to its own page.
          </p>
        </div>

        {/* Domain filter row */}
        <div className="mb-10 flex flex-wrap items-center gap-7 border-b pb-4" style={{ borderColor: "var(--fw-hairline)" }}>
          {TABS.map((t) => {
            const isActive = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className="relative pb-1.5 text-sm font-medium transition-colors focus-ring"
                style={{ color: isActive ? "var(--fw-text)" : "var(--fw-dim)" }}
              >
                {t.label}
                <sup className="ml-1 font-mono text-[9px]">{String(counts[t.key]).padStart(2, "0")}</sup>
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-px h-px" style={{ backgroundColor: "var(--fw-text)" }} />
                )}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <p className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: "var(--fw-dim)" }}>
            Nothing here yet
          </p>
        ) : !useCarousel ? (
          // Fewer than 3 items — nothing to page through, so just stand them
          // centered rather than faking a carousel with permanently-disabled
          // arrows.
          <div className="flex flex-wrap items-center justify-center gap-8">
            {filtered.map((item) => (
              <ProjectCard key={item.id} item={item} highlighted />
            ))}
          </div>
        ) : (
          <div
            className="relative h-[610px] w-full select-none overflow-hidden focus-ring"
            style={{ perspective: 1400 }}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            aria-label="Featured work carousel"
          >
            {/* Prev / next arrows — always enabled, the carousel loops */}
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous project"
              className="absolute left-0 top-1/2 z-30 -translate-y-1/2 rounded-full p-2.5 backdrop-blur-sm focus-ring sm:left-4"
              style={{ backgroundColor: "rgba(0,10,12,.7)", color: "var(--fw-text)", border: "1px solid var(--fw-hairline)" }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next project"
              className="absolute right-0 top-1/2 z-30 -translate-y-1/2 rounded-full p-2.5 backdrop-blur-sm focus-ring sm:right-4"
              style={{ backgroundColor: "rgba(0,10,12,.7)", color: "var(--fw-text)", border: "1px solid var(--fw-hairline)" }}
            >
              <ChevronRight size={18} />
            </button>

            {/* Center card plus up to MAX_VISIBLE_OFFSET neighbors each
                side, positioned by circular distance — so there's always
                something on both sides, even at the "ends" of the list,
                since the last item's neighbor wraps to the first. */}
            <div className="relative mx-auto h-full max-w-[400px]">
              {filtered.map((item, i) => {
                const offset = circularOffset(i, centerIndex, filtered.length);
                if (Math.abs(offset) > MAX_VISIBLE_OFFSET) return null;
                const abs = Math.abs(offset);
                const isCenter = offset === 0;
                const scale = isCenter ? 1 : abs === 1 ? 0.82 : 0.68;
                const translateX = offset * CARD_SPACING_PX;
                const rotateY = isCenter ? 0 : offset > 0 ? -CARD_ROTATE_DEG : CARD_ROTATE_DEG;
                const opacity = isCenter ? 1 : abs === 1 ? 0.7 : 0.35;

                function handleClick(e: MouseEvent<HTMLAnchorElement>) {
                  if (!isCenter) {
                    e.preventDefault();
                    setCenterIndex(i);
                  }
                }

                return (
                  // Centering (-50%) lives on this plain, untouched wrapper —
                  // Framer Motion writes its own inline `transform` for the
                  // animated x/scale/rotateY below, which would otherwise
                  // silently replace a Tailwind `-translate-x-1/2` on the
                  // same element instead of composing with it.
                  <div key={item.id} className="absolute left-1/2 top-0 -translate-x-1/2" style={{ zIndex: 10 - abs }}>
                    <motion.div
                      className="w-[min(360px,calc(100vw-48px))]"
                      style={{ cursor: "pointer" }}
                      initial={false}
                      animate={
                        reducedMotion
                          ? { x: translateX, scale, opacity }
                          : { x: translateX, scale, rotateY, opacity }
                      }
                      transition={{ duration: 0.55, ease: EASE }}
                    >
                      <ProjectCard item={item} highlighted={isCenter} onClick={handleClick} />
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-16 flex justify-center">
          <Link
            href="/projects"
            className="border-b pb-0.5 font-mono text-[13px] uppercase tracking-[0.2em] transition-colors focus-ring"
            style={{ color: "var(--fw-body)", borderColor: "var(--fw-hairline)" }}
          >
            View all projects ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
