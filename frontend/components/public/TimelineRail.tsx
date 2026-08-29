"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateRange } from "@/lib/utils";
import type { TimelineEvent } from "@/types/content";

const CATEGORIES = [
  "education",
  "experience",
  "research",
  "project",
  "leadership",
  "achievement",
  "certification",
  "volunteering",
];

const CATEGORY_LABELS: Record<string, string> = {
  education: "Education",
  experience: "Experience",
  research: "Research",
  project: "Project",
  leadership: "Leadership",
  achievement: "Achievement",
  certification: "Certification",
  volunteering: "Volunteering",
};

export function TimelineRail({ events }: { events: TimelineEvent[] }) {
  const availableCategories = useMemo(
    () => CATEGORIES.filter((c) => events.some((e) => e.category === c)),
    [events]
  );

  const [activeCategory, setActiveCategory] = useState<string>(() => availableCategories[0] ?? "");

  const filtered = events.filter((e) => e.category === activeCategory);
  const sorted = [...filtered].sort((a, b) => (a.start_date < b.start_date ? 1 : -1));

  if (events.length === 0) {
    return (
      <EmptyState
        title="No timeline events yet"
        description="Add milestones in the admin panel — education, experience, research, projects, leadership, achievements — to build your journey here."
      />
    );
  }

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center gap-6 border-b border-border pb-4">
        {availableCategories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className="pb-1 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors focus-ring"
              style={{
                color: isActive ? "var(--color-accent)" : "var(--color-text-secondary)",
                borderBottom: isActive ? "1px solid var(--color-accent)" : "1px solid transparent",
              }}
            >
              {CATEGORY_LABELS[category] ?? category}
              <sup className="ml-1 text-[9px]">
                {String(events.filter((e) => e.category === category).length).padStart(2, "0")}
              </sup>
            </button>
          );
        })}
      </div>

      <ol className="relative border-l border-border pl-8">
        {sorted.map((event, i) => (
          <motion.li
            key={event.id}
            layout
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.03, 0.3), ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 last:mb-0"
          >
            <span
              className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border-2 border-bg"
              style={{ backgroundColor: `var(--cat-${event.category})` }}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Badge category={event.category}>{CATEGORY_LABELS[event.category] ?? event.category}</Badge>
              <span className="font-mono text-xs text-text-secondary">
                {formatDateRange(event.start_date, event.end_date)}
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold">{event.title}</h3>
            {event.organization && <p className="text-sm text-text-secondary">{event.organization}</p>}
            {event.description_markdown && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">{event.description_markdown}</p>
            )}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
