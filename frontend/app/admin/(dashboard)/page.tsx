"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "@/components/admin/StatCard";
import { RESOURCE_NAV_ORDER, RESOURCES } from "@/lib/admin/resources";
import { api } from "@/lib/api-client";

interface AdminStats {
  projects_total: number;
  projects_published: number;
  publications_total: number;
  certifications_total: number;
  experiences_total: number;
  leadership_roles_total: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    api.get<AdminStats>("/stats/admin", undefined, true).then(setStats).catch(() => setStats(null));
  }, []);

  const chartData = stats
    ? [
        { name: "Projects", count: stats.projects_total },
        { name: "Publications", count: stats.publications_total },
        { name: "Certifications", count: stats.certifications_total },
        { name: "Experience", count: stats.experiences_total },
        { name: "Leadership", count: stats.leadership_roles_total },
      ]
    : [];

  return (
    <div>
      <h1 className="mb-8 font-display text-2xl font-semibold">Dashboard</h1>

      {stats && (
        <>
          <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <StatCard label="Projects" value={stats.projects_total} sublabel={`${stats.projects_published} published`} />
            <StatCard label="Publications" value={stats.publications_total} />
            <StatCard label="Certifications" value={stats.certifications_total} />
            <StatCard label="Experience" value={stats.experiences_total} />
            <StatCard label="Leadership Roles" value={stats.leadership_roles_total} />
          </div>

          <div className="mb-10 rounded-xl border border-border p-6">
            <h2 className="mb-4 font-display text-base font-semibold">Content by type</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-secondary)" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", borderRadius: 8 }}
                  />
                  <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <div>
        <h2 className="mb-4 font-display text-base font-semibold">Manage content</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RESOURCE_NAV_ORDER.map((key) => (
            <Link
              key={key}
              href={`/admin/${key}`}
              className="rounded-lg border border-border p-4 text-sm transition-colors hover:border-accent/40 hover:bg-white/5 focus-ring"
            >
              {RESOURCES[key].pluralLabel}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
