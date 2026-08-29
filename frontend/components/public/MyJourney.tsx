"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { formatDate } from "@/lib/utils";
import type { Achievement, Experience, LeadershipRole } from "@/types/content";

const EASE = [0.16, 1, 0.3, 1] as const;
const STAGGER_S = 0.09;
const ENTER_DURATION_S = 0.62;
const COLLAPSE_MS = 620;

// Scoped, self-contained palette for this section only — mirrors the pattern
// used by FeaturedProjects (FW_VARS): not the sitewide theme, just this block.
const MJ_VARS: CSSProperties = {
  ["--mj-bg" as string]: "linear-gradient(to bottom, var(--color-bg-elevated), var(--color-bg))", // continues FeaturedProjects' fade back down before the scanner section
  ["--mj-text" as string]: "#F2F7F7",
  ["--mj-body" as string]: "#8B9C9C",
  ["--mj-dim" as string]: "#5F7072",
  ["--mj-hairline" as string]: "rgba(231,237,237,.12)",
  ["--mj-highlight" as string]: "#D7E0E0",
  ["--mj-unfocused" as string]: "#7F9090",
};

type TabKey = "experience" | "leadership" | "achievement";

interface JourneyEntry {
  id: string;
  role: string;
  categoryLabel: string;
  org: string;
  dateStart?: string | null;
  dateEnd?: string | null;
  isCurrent?: boolean;
  note: string;
  tags: string[];
}

function titleCase(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function experienceToEntry(e: Experience): JourneyEntry {
  return {
    id: e.id,
    role: e.position,
    categoryLabel: titleCase(e.employment_type),
    org: e.organization,
    dateStart: e.start_date,
    dateEnd: e.end_date,
    isCurrent: e.is_current,
    note: e.achievements[0]?.text || e.responsibilities[0]?.text || "",
    tags: e.technologies.map((t) => t.name),
  };
}

function leadershipToEntry(l: LeadershipRole): JourneyEntry {
  return {
    id: l.id,
    role: l.role_title,
    categoryLabel: titleCase(l.role_kind),
    org: l.organization,
    dateStart: l.start_date,
    dateEnd: l.end_date,
    isCurrent: l.is_current,
    note: l.achievements[0]?.text || l.responsibilities[0]?.text || l.description_markdown || "",
    tags: [],
  };
}

function achievementToEntry(a: Achievement): JourneyEntry {
  return {
    id: a.id,
    role: a.title,
    categoryLabel: titleCase(a.category),
    org: a.organization || "",
    dateStart: a.date,
    dateEnd: null,
    isCurrent: false,
    note: a.description_markdown || "",
    tags: a.metrics.map((m) => `${m.label}: ${m.value}`),
  };
}

export function MyJourney({
  experiences,
  leadership,
  achievements,
}: {
  experiences: Experience[];
  leadership: LeadershipRole[];
  achievements: Achievement[];
}) {
  const reducedMotion = useReducedMotion();

  const entriesByTab = useMemo<Record<TabKey, JourneyEntry[]>>(
    () => ({
      experience: experiences.map(experienceToEntry),
      leadership: leadership.map(leadershipToEntry),
      achievement: achievements.map(achievementToEntry),
    }),
    [experiences, leadership, achievements]
  );

  const TABS: { key: TabKey; label: string }[] = [
    { key: "experience", label: "Experience" },
    { key: "leadership", label: "Leadership" },
    { key: "achievement", label: "Achievement" },
  ];

  const [tab, setTab] = useState<TabKey>("experience");
  const [focusedId, setFocusedId] = useState<string | null>(entriesByTab.experience[0]?.id ?? null);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  function toggleNote(id: string) {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const entries = entriesByTab[tab];

  // Switching tabs resets focus to the first entry.
  useEffect(() => {
    setFocusedId(entries[0]?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const focusedIndex = Math.max(
    0,
    entries.findIndex((e) => e.id === focusedId)
  );
  const total = entries.length;
  const counter = `${String(focusedIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <section id="journey" style={{ ...MJ_VARS, background: "var(--mj-bg)" }}>
      <div className="container-content py-24" style={{ fontFamily: "var(--font-archivo), sans-serif" }}>
        {/* Header */}
        <div
          className="mb-14 flex flex-wrap items-end justify-between gap-8 border-b pb-10"
          style={{ borderColor: "var(--mj-hairline)" }}
        >
          <div>
            <p
              className="mb-3 font-mono text-[13px] uppercase tracking-[0.25em]"
              style={{ color: "var(--mj-dim)" }}
            >
              My Journey · {counter}
            </p>
            <h2
              className="text-[32px] font-bold sm:text-[42px]"
              style={{ color: "var(--mj-text)", letterSpacing: "-0.04em" }}
            >
              The roles, causes, and moments that shaped how I work
            </h2>
          </div>

          <div className="flex items-center gap-7">
            {TABS.map((t) => {
              const isActive = tab === t.key;
              const count = entriesByTab[t.key].length;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className="relative pb-1.5 text-sm font-medium transition-colors focus-ring"
                  style={{ color: isActive ? "var(--mj-text)" : "#5F7070" }}
                >
                  {t.label}
                  <sup className="ml-1 font-mono text-[9px]">{String(count).padStart(2, "0")}</sup>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-px h-px" style={{ backgroundColor: "var(--mj-text)" }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stepper */}
        {entries.length === 0 ? (
          <p className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: "var(--mj-dim)" }}>
            Nothing here yet
          </p>
        ) : (
          <div key={tab}>
            {entries.map((entry, i) => {
              const isFocused = entry.id === focusedId;
              const isOpen = isFocused;
              const isNoteExpanded = expandedNotes.has(entry.id);
              // Heuristic — no DOM measurement available here, but ~2 lines
              // of this note's width/size works out to roughly 130 chars.
              const noteNeedsToggle = entry.note.length > 130;
              const startLabel = entry.dateStart ? formatDate(entry.dateStart) : "";
              const endLabel = entry.isCurrent ? "Present" : entry.dateEnd ? formatDate(entry.dateEnd) : "";

              return (
                <motion.div
                  key={entry.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-10% 0px" }}
                  transition={{ duration: ENTER_DURATION_S, delay: i * STAGGER_S, ease: EASE }}
                  className="flex flex-col gap-2 border-b py-5 min-[700px]:grid min-[700px]:grid-cols-[130px_22px_minmax(0,1fr)] min-[700px]:items-start min-[700px]:gap-x-[22px] min-[700px]:border-none min-[700px]:py-6"
                  style={{ borderColor: "var(--mj-hairline)" }}
                >
                  {/* Column 1 — date, also the focus trigger */}
                  <button
                    type="button"
                    onClick={() => setFocusedId(entry.id)}
                    className="flex flex-row items-baseline gap-2 font-mono text-[11px] uppercase tracking-wider transition-colors focus-ring min-[700px]:flex-col min-[700px]:items-end min-[700px]:gap-0.5 min-[700px]:pt-0.5 min-[700px]:text-right"
                    style={{ color: entry.isCurrent ? "var(--color-accent)" : isFocused ? "var(--mj-text)" : "var(--mj-unfocused)" }}
                  >
                    <span>{startLabel}</span>
                    {endLabel && <span>{endLabel}</span>}
                  </button>

                  {/* Column 2 — spine (hidden below 700px) */}
                  <div className="relative hidden min-[700px]:flex min-[700px]:h-full min-[700px]:justify-center">
                    <span
                      className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 transition-colors duration-500"
                      style={{ backgroundColor: isFocused ? "rgba(215,224,224,.45)" : "var(--mj-hairline)" }}
                    />
                    <span
                      className="absolute left-1/2 top-[0.65em] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-350"
                      style={{
                        width: isFocused ? 11 : 7,
                        height: isFocused ? 11 : 7,
                        backgroundColor: entry.isCurrent ? "var(--color-accent)" : isFocused ? "var(--mj-highlight)" : "transparent",
                        borderColor: entry.isCurrent ? "var(--color-accent)" : isFocused ? "var(--mj-highlight)" : "var(--mj-dim)",
                      }}
                    />
                  </div>

                  {/* Column 3 — content */}
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3
                        className="text-[22px] font-semibold sm:text-[24px]"
                        style={{ color: entry.isCurrent ? "var(--color-accent)" : isFocused ? "var(--mj-text)" : "var(--mj-unfocused)" }}
                      >
                        {entry.role}
                      </h3>
                      {entry.categoryLabel && (
                        <span
                          className="font-mono text-[10px] uppercase tracking-[0.2em]"
                          style={{ color: "var(--mj-dim)" }}
                        >
                          {entry.categoryLabel}
                        </span>
                      )}
                    </div>
                    {entry.org && (
                      <p className="mt-1 text-sm" style={{ color: "var(--mj-body)" }}>
                        {entry.org}
                      </p>
                    )}

                    <div
                      className="overflow-hidden transition-[max-height,opacity] ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{
                        maxHeight: isOpen ? (isNoteExpanded ? 600 : 220) : 0,
                        opacity: isOpen ? 1 : 0,
                        transitionDuration: `${COLLAPSE_MS}ms`,
                      }}
                    >
                      <div className="pt-4">
                        {entry.note && (
                          <>
                            <p
                              className={isNoteExpanded ? "text-sm" : "line-clamp-2 text-sm"}
                              style={{ color: "var(--mj-body)" }}
                            >
                              {entry.note}
                            </p>
                            {noteNeedsToggle && (
                              <button
                                type="button"
                                onClick={() => toggleNote(entry.id)}
                                className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition-colors hover:text-white"
                                style={{ color: "var(--mj-dim)" }}
                              >
                                {isNoteExpanded ? "Read less" : "Read more"}
                              </button>
                            )}
                          </>
                        )}
                        {entry.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {entry.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-[5px] border px-2 py-1 font-mono text-[10px]"
                                style={{ borderColor: "var(--mj-hairline)", color: "var(--mj-body)" }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Links out to the full /timeline archive page */}
        {entries.length > 0 && (
          <div className="mt-12 flex justify-center">
            <Link
              href="/timeline"
              className="border-b pb-0.5 font-mono text-[13px] uppercase tracking-[0.2em] transition-colors focus-ring"
              style={{ color: "var(--mj-body)", borderColor: "var(--mj-hairline)" }}
            >
              View full timeline ↗
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
