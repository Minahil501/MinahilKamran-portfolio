import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { getAchievements } from "@/lib/content-api";

export const metadata: Metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  const { items: achievements } = await getAchievements("?page_size=100&sort=display_order");

  return (
    <div className="container-content max-w-4xl py-24">
      <SectionHeader eyebrow="Achievements" title="Awards & Milestones" />

      {achievements.length === 0 ? (
        <EmptyState title="No achievements yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {achievements.map((a) => (
            <Card key={a.id}>
              <Trophy size={20} className="mb-3 text-accent" />
              <h3 className="font-display text-base font-semibold">{a.title}</h3>
              <p className="mt-1 text-xs text-text-secondary">
                {a.organization} {a.date && `· ${formatDate(a.date)}`}
              </p>
              {a.description_markdown && <p className="mt-3 text-sm text-text-secondary">{a.description_markdown}</p>}
              {a.metrics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {a.metrics.map((m) => (
                    <span key={m.id} className="text-xs text-text-secondary">
                      <span className="font-semibold text-text-primary">{m.value}</span> {m.label}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
