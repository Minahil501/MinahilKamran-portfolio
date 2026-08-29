import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, FileDown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";
import { getPublicationBySlug } from "@/lib/content-api";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const pub = await getPublicationBySlug(params.slug);
  if (!pub) return {};
  return { title: pub.title, description: pub.abstract || undefined };
}

export default async function PublicationDetailPage({ params }: PageProps) {
  const pub = await getPublicationBySlug(params.slug);
  if (!pub) notFound();

  return (
    <article className="container-content max-w-3xl py-24">
      <Badge variant="outline">{pub.venue_type.replace(/_/g, " ")}</Badge>
      <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">{pub.title}</h1>
      <p className="mt-3 text-text-secondary">{pub.authors.map((a) => a.name).join(", ")}</p>
      <p className="mt-1 font-mono text-sm text-text-secondary">
        {pub.venue} {pub.publication_date && `· ${formatDate(pub.publication_date)}`}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {pub.paper_url && (
          <a href={pub.paper_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-white/5 focus-ring">
            <ExternalLink size={16} /> View Paper
          </a>
        )}
        {pub.repository_url && (
          <a href={pub.repository_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-white/5 focus-ring">
            <FileDown size={16} /> Repository
          </a>
        )}
      </div>

      {pub.abstract && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-semibold">Abstract</h2>
          <p className="leading-relaxed text-text-secondary whitespace-pre-line">{pub.abstract}</p>
        </section>
      )}

      {pub.my_contribution && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-semibold">My Contribution</h2>
          <p className="leading-relaxed text-text-secondary whitespace-pre-line">{pub.my_contribution}</p>
        </section>
      )}

      {pub.keywords && pub.keywords.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {pub.keywords.map((kw) => (
            <Badge key={kw} variant="outline">
              {kw}
            </Badge>
          ))}
        </div>
      )}
    </article>
  );
}
