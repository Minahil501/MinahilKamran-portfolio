import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateRange } from "@/lib/utils";
import { getEducation } from "@/lib/content-api";

export const metadata: Metadata = { title: "Education" };

export default async function EducationPage() {
  const education = await getEducation();

  return (
    <div className="container-content max-w-3xl py-24">
      <SectionHeader eyebrow="Education" title="Academic Background" />

      {education.length === 0 ? (
        <EmptyState title="No education entries yet" />
      ) : (
        <div className="space-y-6">
          {education.map((edu) => (
            <Card key={edu.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold">{edu.institution}</h2>
                  <p className="text-sm text-text-secondary">
                    {edu.degree}
                    {edu.field_of_study && `, ${edu.field_of_study}`}
                  </p>
                </div>
                <span className="font-mono text-xs text-text-secondary">{formatDateRange(edu.start_date, edu.end_date)}</span>
              </div>
              {edu.show_grade && edu.grade_display && <p className="mt-2 text-sm text-text-secondary">Grade: {edu.grade_display}</p>}
              {edu.description_markdown && <p className="mt-3 text-sm leading-relaxed text-text-secondary">{edu.description_markdown}</p>}
              {edu.relevant_coursework && edu.relevant_coursework.length > 0 && (
                <p className="mt-3 text-xs text-text-secondary">
                  <span className="font-semibold text-text-primary">Relevant coursework: </span>
                  {edu.relevant_coursework.join(", ")}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
