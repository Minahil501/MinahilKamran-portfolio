import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { Project } from "@/types/content";

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const description = project.solution || project.tagline;
  const meta = [project.domain?.replace(/_/g, " "), project.year_start ? String(project.year_start) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative block aspect-[3/2] [perspective:1400px] focus-ring"
    >
      <div className="relative h-full w-full transition-transform duration-700 ease-confident [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        {/* Front — image only, no text, until the card is flipped */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)] [backface-visibility:hidden]">
          {project.cover_image ? (
            <Image
              src={project.cover_image.cloudinary_url}
              alt={project.cover_image.alt_text || project.name}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-bg">
              <ImageOff size={24} className="text-text-secondary" aria-hidden="true" />
              <span className="text-sm font-medium text-text-secondary">No preview yet</span>
            </div>
          )}
          {featured && (
            <Badge variant="featured" className="absolute left-4 top-4 backdrop-blur-sm">
              Featured
            </Badge>
          )}
        </div>

        {/* Back — all the story text, revealed on flip */}
        <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-bg-elevated p-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div>
            <h3 className="font-display text-xl font-semibold text-text-primary">{project.name}</h3>
            {meta && <p className="mt-1 font-mono text-xs uppercase tracking-wider text-text-secondary/70">{meta}</p>}
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-text-secondary">{description}</p>
          </div>

          <div>
            {project.technologies.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech.id}
                    className="rounded-full border border-border bg-white/5 px-2.5 py-1 text-[11px] font-medium text-text-secondary"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            )}
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-[color:var(--color-bg)] transition-colors duration-200 group-hover:bg-accent-hover">
              View project
              <ArrowUpRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
