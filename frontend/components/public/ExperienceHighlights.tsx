import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { formatDateRange } from "@/lib/utils";
import type { Experience } from "@/types/content";

export function ExperienceHighlights({ experiences }: { experiences: Experience[] }) {
  return (
    <section id="experience">
      <Reveal className="container-content py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader eyebrow="Experience" title="Where I've worked" />
          <Button href="/experience" variant="secondary">
            View all experience
          </Button>
        </div>

        {experiences.length === 0 ? (
          <EmptyState title="No experience added yet" description="Add roles in the admin panel." />
        ) : (
          <div className="space-y-4">
            {experiences.map((exp) => (
              <Card key={exp.id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{exp.position}</h3>
                    <p className="text-sm text-text-secondary">
                      {exp.organization} {exp.is_remote && "· Remote"}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-text-secondary">
                    {formatDateRange(exp.start_date, exp.end_date, exp.is_current)}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}
