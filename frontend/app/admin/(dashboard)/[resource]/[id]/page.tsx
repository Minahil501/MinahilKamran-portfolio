"use client";

import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getResourceConfig } from "@/lib/admin/resources";
import { getById } from "@/lib/admin/api";
import { CrudForm } from "@/components/admin/CrudForm";
import { Skeleton } from "@/components/ui/Skeleton";

export default function EditResourcePage() {
  const params = useParams<{ resource: string; id: string }>();
  if (!params) notFound();
  const config = getResourceConfig(params.resource);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!config) return;
    getById<Record<string, unknown>>(config, params.id)
      .then(setData)
      .catch(() => setError("Failed to load this item."));
  }, [config, params.id]);

  if (!config) notFound();

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${config.key}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary">
        <ArrowLeft size={14} /> Back to {config.pluralLabel}
      </Link>
      <h1 className="mb-8 font-display text-2xl font-semibold">Edit {config.label}</h1>

      {error && <p className="text-sm text-danger">{error}</p>}
      {!data && !error && (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {data && <CrudForm config={config} initialData={data} itemId={params.id} />}
    </div>
  );
}
