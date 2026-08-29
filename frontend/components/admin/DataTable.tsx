"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react";
import type { ResourceConfig } from "@/types/admin";
import { deleteResource, listAdmin } from "@/lib/admin/api";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

interface Row {
  id: string;
  [key: string]: unknown;
}

export function DataTable({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const items = await listAdmin<Row>(config);
      setRows(items);
    } catch {
      setError("Failed to load. Make sure the backend is running and you're logged in.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.key]);

  async function handleDelete(id: string) {
    if (!confirm(`Delete this ${config.label.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await deleteResource(config, id);
      setRows((prev) => prev.filter((r) => r.id !== id));
    } catch {
      alert("Failed to delete.");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">{config.pluralLabel}</h1>
        <Link
          href={`/admin/${config.key}/new`}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-[color:var(--color-bg)] transition-colors hover:bg-accent-hover focus-ring"
        >
          <Plus size={16} /> New {config.label}
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : rows.length === 0 ? (
        <EmptyState title={`No ${config.pluralLabel.toLowerCase()} yet`} description={`Click "New ${config.label}" to add your first one.`} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-bg-elevated text-xs uppercase tracking-wider text-text-secondary">
              <tr>
                {config.columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-medium">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0 hover:bg-white/[0.02]">
                  {config.columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {renderCell(row[col.key], col.type)}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-3">
                      <Link href={`/admin/${config.key}/${row.id}`} className="text-text-secondary transition-colors hover:text-accent" aria-label="Edit">
                        <Pencil size={16} />
                      </Link>
                      <button onClick={() => handleDelete(row.id)} className="text-text-secondary transition-colors hover:text-danger" aria-label="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function renderCell(value: unknown, type?: string) {
  if (value === null || value === undefined || value === "") return <span className="text-text-secondary">—</span>;

  if (type === "boolean") {
    return value ? <CheckCircle2 size={16} className="text-success" /> : <XCircle size={16} className="text-text-secondary" />;
  }
  if (type === "date") {
    return formatDate(String(value));
  }
  if (type === "badge") {
    return (
      <span className="rounded-full bg-white/8 px-2 py-1 text-xs text-text-secondary">{String(value).replace(/_/g, " ")}</span>
    );
  }
  return String(value);
}
