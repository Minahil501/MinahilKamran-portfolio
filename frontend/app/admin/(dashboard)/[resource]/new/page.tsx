"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getResourceConfig } from "@/lib/admin/resources";
import { CrudForm } from "@/components/admin/CrudForm";

export default function NewResourcePage({ params }: { params: { resource: string } }) {
  const config = getResourceConfig(params.resource);
  if (!config) notFound();

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${config.key}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary">
        <ArrowLeft size={14} /> Back to {config.pluralLabel}
      </Link>
      <h1 className="mb-8 font-display text-2xl font-semibold">New {config.label}</h1>
      <CrudForm config={config} />
    </div>
  );
}
