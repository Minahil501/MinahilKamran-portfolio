import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Github, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { getProjectBySlug } from "@/lib/content-api";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.tagline,
    openGraph: { title: project.name, description: project.tagline },
  };
}

const LINK_ICONS = [
  { key: "github_url", icon: Github, label: "GitHub" },
  { key: "live_demo_url", icon: ExternalLink, label: "Live Demo" },
  { key: "documentation_url", icon: FileText, label: "Docs" },
  { key: "video_url", icon: PlayCircle, label: "Video" },
] as const;

// Deliberately doesn't render every field at once (per spec §7) — the story
// (problem/solution/features/results) leads, technical links and metadata
// support it, and team/gallery only render when populated.
export default async function ProjectDetailPage({ params }: PageProps) {
  const project = await getProjectBySlug(params.slug);
  if (!project) notFound();

  return (
    <article className="container-content max-w-3xl py-24">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Badge variant="outline">{project.domain.replace(/_/g, " ")}</Badge>
        {project.is_domain_project && <Badge variant="featured">Domain Project</Badge>}
        {(project.year_start || project.year_end) && (
          <span className="font-mono text-xs text-text-secondary">
            {project.year_start}
            {project.year_end && project.year_end !== project.year_start ? `–${project.year_end}` : ""}
          </span>
        )}
      </div>

      <h1 className="font-display text-4xl font-semibold sm:text-5xl">{project.name}</h1>
      <p className="mt-4 text-lg text-text-secondary">{project.solution || project.tagline}</p>

      {project.cover_image && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-xl border border-border bg-bg-elevated">
          <Image
            src={project.cover_image.cloudinary_url}
            alt={project.cover_image.alt_text || project.name}
            fill
            sizes="768px"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {LINK_ICONS.map(({ key, icon: Icon, label }) => {
          const url = project[key];
          if (!url) return null;
          return (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:bg-white/5 focus-ring"
            >
              <Icon size={16} /> {label}
            </a>
          );
        })}
      </div>

      {project.technologies.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <Badge key={tech.id} variant="outline">
              {tech.name}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-12 space-y-10 text-base leading-relaxed text-text-secondary">
        {project.problem_statement && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">The Problem</h2>
            <p className="whitespace-pre-line">{project.problem_statement}</p>
          </section>
        )}
        {project.solution && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">The Solution</h2>
            <p className="whitespace-pre-line">{project.solution}</p>
          </section>
        )}
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">Overview</h2>
          <MarkdownContent content={project.description_markdown} />
        </section>

        {project.features.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">Key Features</h2>
            <ul className="list-inside list-disc space-y-1.5">
              {project.features.map((f) => (
                <li key={f.id}>{f.text}</li>
              ))}
            </ul>
          </section>
        )}

        {project.results.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">Results</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {project.results.map((r) => (
                <div key={r.id} className="rounded-lg border border-border p-4 text-center">
                  <p className="font-display text-xl font-semibold text-accent">{r.value}</p>
                  <p className="mt-1 text-xs text-text-secondary">{r.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {project.gallery.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">Gallery</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {project.gallery.map(
                (img) =>
                  img.media && (
                    <div key={img.id} className="relative aspect-video overflow-hidden rounded-lg border border-border bg-bg-elevated">
                      <Image src={img.media.cloudinary_url} alt={img.caption || img.media.alt_text || project.name} fill sizes="384px" className="object-cover" />
                    </div>
                  )
              )}
            </div>
          </section>
        )}

        {project.team_members.length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold text-text-primary">Team</h2>
            <ul className="space-y-1">
              {project.team_members.map((m) => (
                <li key={m.id}>
                  {m.name}
                  {m.role && <span className="text-text-secondary"> — {m.role}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
