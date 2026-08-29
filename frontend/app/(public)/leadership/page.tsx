import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDateRange } from "@/lib/utils";
import { getLeadership } from "@/lib/content-api";

export const metadata: Metadata = { title: "Leadership & Community" };

const KIND_TABS = [
  { value: "", label: "All" },
  { value: "leadership", label: "Leadership" },
  { value: "ambassadorship", label: "Ambassadorships" },
  { value: "volunteering", label: "Volunteering" },
];

interface PageProps {
  searchParams: { kind?: string };
}

// One unified table filtered by role_kind — see
// docs/CONTENT_MODEL.md#leadership-ambassadorship-volunteering.
export default async function LeadershipPage({ searchParams }: PageProps) {
  const params = new URLSearchParams({ page_size: "100", sort: "display_order" });
  if (searchParams.kind) params.set("role_kind", searchParams.kind);

  const { items: roles } = await getLeadership(`?${params.toString()}`);

  return (
    <div className="container-content max-w-4xl py-24">
      <SectionHeader eyebrow="Beyond the Job" title="Leadership & Community" />

      <div className="mb-8 flex flex-wrap gap-2">
        {KIND_TABS.map((tab) => {
          const isActive = (searchParams.kind || "") === tab.value;
          const href = tab.value ? `/leadership?kind=${tab.value}` : "/leadership";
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

      {roles.length === 0 ? (
        <EmptyState title="Nothing here yet" />
      ) : (
        <div className="space-y-4">
          {roles.map((role) => (
            <Card key={role.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold">{role.role_title}</h3>
                  <p className="text-sm text-text-secondary">{role.organization}</p>
                </div>
                <span className="font-mono text-xs text-text-secondary">
                  {formatDateRange(role.start_date, role.end_date, role.is_current)}
                </span>
              </div>
              {role.description_markdown && <p className="mt-3 text-sm text-text-secondary">{role.description_markdown}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
