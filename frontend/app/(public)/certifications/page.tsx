import type { Metadata } from "next";
import { Award, ExternalLink } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { getCertifications } from "@/lib/content-api";

export const metadata: Metadata = { title: "Certifications" };

interface PageProps {
  searchParams: { category?: string; search?: string };
}

export default async function CertificationsPage({ searchParams }: PageProps) {
  const params = new URLSearchParams({ page_size: "100", sort: "display_order" });
  if (searchParams.category) params.set("category", searchParams.category);
  if (searchParams.search) params.set("search", searchParams.search);

  const { items: certifications, total } = await getCertifications(`?${params.toString()}`);

  return (
    <div className="container-content py-24">
      <SectionHeader
        eyebrow="Certifications"
        title="Certifications & Badges"
        description={`${total} credential${total === 1 ? "" : "s"} across cloud, AI/ML, data, and development.`}
      />

      <form action="/certifications" className="mb-10 flex gap-2">
        <input
          type="search"
          name="search"
          defaultValue={searchParams.search}
          placeholder="Search certifications..."
          className="w-full max-w-sm rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring"
        />
      </form>

      {certifications.length === 0 ? (
        <EmptyState title="No certifications yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert) => (
            <Card key={cert.id}>
              <div className="flex items-start gap-3">
                {cert.issuing_organization_logo_url ? (
                  <img
                    src={cert.issuing_organization_logo_url}
                    alt={cert.issuing_organization}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded object-contain"
                  />
                ) : (
                  <Award size={20} className="mt-0.5 shrink-0 text-accent" />
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold leading-snug">{cert.name}</h3>
                  <p className="mt-1 text-xs text-text-secondary">{cert.issuing_organization}</p>
                  {cert.issue_date && <p className="mt-1 font-mono text-xs text-text-secondary">{formatDate(cert.issue_date)}</p>}
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2 inline-flex items-center gap-1 text-xs text-accent hover:text-accent-hover"
                    >
                      Verify <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
