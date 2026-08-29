import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateRange } from "@/lib/utils";
import { getExperiences } from "@/lib/content-api";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage() {
  const { items: experiences } = await getExperiences("?page_size=50&sort=display_order");

  return (
    <div className="container-content max-w-4xl py-24">
      <SectionHeader eyebrow="Experience" title="Professional Experience" />

      {experiences.length === 0 ? (
        <EmptyState title="No experience added yet" />
      ) : (
        <div className="space-y-6">
          {experiences.map((exp) => (
            <Card key={exp.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">{exp.position}</h2>
                  <p className="text-sm text-text-secondary">
                    {exp.organization} {exp.location && `· ${exp.location}`} {exp.is_remote && "· Remote"}
                  </p>
                </div>
                <span className="font-mono text-xs text-text-secondary">
                  {formatDateRange(exp.start_date, exp.end_date, exp.is_current)}
                </span>
              </div>

              {exp.description_markdown && (
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{exp.description_markdown}</p>
              )}

              {exp.responsibilities.length > 0 && (
                <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-text-secondary">
                  {exp.responsibilities.map((r) => (
                    <li key={r.id}>{r.text}</li>
                  ))}
                </ul>
              )}

              {exp.technologies.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {exp.technologies.map((t) => (
                    <Badge key={t.id} variant="outline">
                      {t.name}
                    </Badge>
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
