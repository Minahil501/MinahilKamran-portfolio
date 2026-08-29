import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import { getPublications } from "@/lib/content-api";

export const metadata: Metadata = { title: "Research & Publications" };

export default async function ResearchPage() {
  const { items: publications } = await getPublications("?page_size=50&sort=publication_date&order=desc");

  return (
    <div className="container-content max-w-4xl py-24">
      <SectionHeader eyebrow="Research" title="Publications" description="Academic and research contributions across AI/ML and related fields." />

      {publications.length === 0 ? (
        <EmptyState title="No publications yet" />
      ) : (
        <div className="space-y-4">
          {publications.map((pub) => (
            <Link key={pub.id} href={`/research/${pub.slug}`} className="focus-ring block rounded-xl">
              <Card hover>
                <div className="flex items-start gap-4">
                  <FileText size={20} className="mt-1 shrink-0 text-accent" />
                  <div>
                    <h2 className="font-display text-lg font-semibold">{pub.title}</h2>
                    <p className="mt-1 text-sm text-text-secondary">
                      {pub.authors.map((a) => a.name).join(", ")}
                    </p>
                    <p className="mt-1 text-xs font-mono text-text-secondary">
                      {pub.venue} {pub.publication_date && `· ${formatDate(pub.publication_date)}`}
                    </p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
