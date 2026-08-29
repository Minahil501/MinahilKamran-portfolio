import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectCard } from "@/components/public/ProjectCard";
import { getProjects } from "@/lib/content-api";

export const metadata: Metadata = {
  title: "Projects",
  description: "The complete archive of my Computer Science, AI/ML, and software engineering projects.",
};

const TYPE_TABS = [
  { value: "", label: "All Projects" },
  { value: "professional", label: "Professional / Domain" },
  { value: "course", label: "Course Projects" },
  { value: "experiment", label: "Experiments" },
];

interface PageProps {
  searchParams: { type?: string; domain?: string; search?: string; sort?: string };
}

// Powers spec §8 (search/filter/sort) directly via query params — no
// client-side filtering of a fully-loaded dataset, so this scales as the
// project count grows. See docs/CONTENT_MODEL.md#projects.
export default async function ProjectsArchivePage({ searchParams }: PageProps) {
  const params = new URLSearchParams({ page_size: "60" });
  if (searchParams.type) params.set("project_type", searchParams.type);
  if (searchParams.domain) params.set("domain", searchParams.domain);
  if (searchParams.search) params.set("search", searchParams.search);
  params.set("sort", searchParams.sort || "display_order");

  const { items: projects, total } = await getProjects(`?${params.toString()}`);

  return (
    <div className="container-content py-24">
      <SectionHeader
        eyebrow="Complete CS Journey"
        title="All Projects"
        description={`${total} project${total === 1 ? "" : "s"} spanning AI/ML, generative AI, full-stack development, data, cloud, and coursework.`}
      />

      <div className="mb-10 flex flex-wrap items-center gap-6 border-b border-border pb-6">
        <div className="flex flex-wrap gap-2">
          {TYPE_TABS.map((tab) => {
            const isActive = (searchParams.type || "") === tab.value;
            const href = tab.value ? `/projects?type=${tab.value}` : "/projects";
            return (
              <Link
                key={tab.value}
                href={href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-ring ${
                  isActive ? "bg-accent text-[color:var(--color-bg)]" : "bg-white/5 text-text-secondary hover:bg-white/10"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <form action="/projects" className="ml-auto flex items-center gap-2">
          {searchParams.type && <input type="hidden" name="type" value={searchParams.type} />}
          <input
            type="search"
            name="search"
            defaultValue={searchParams.search}
            placeholder="Search projects..."
            className="w-56 rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring"
          />
        </form>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Try a different filter, or add projects from the admin panel."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} featured={project.tier === "featured"} />
          ))}
        </div>
      )}
    </div>
  );
}
