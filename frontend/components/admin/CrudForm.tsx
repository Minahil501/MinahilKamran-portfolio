"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Save, Trash2 } from "lucide-react";
import type { ResourceConfig } from "@/types/admin";
import { FormField } from "@/components/admin/FormField";
import { ApiError } from "@/lib/api-client";
import { createResource, deleteResource, updateResource } from "@/lib/admin/api";

interface Props {
  config: ResourceConfig;
  initialData?: Record<string, unknown>;
  itemId?: string;
}

// Renders create/edit forms from a ResourceConfig's `sections` — one code
// path for every generic-CRUD resource, per docs/ADMIN_CMS.md#generic-crud-pattern.
function flattenIds<T extends { id: string }>(items: T[] | undefined): string[] {
  return (items ?? []).map((i) => i.id);
}

function buildInitialFormData(config: ResourceConfig, initialData?: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const section of config.sections) {
    for (const field of section.fields) {
      if (!initialData) {
        data[field.key] = field.type === "boolean" ? false : field.type === "objectList" || field.type === "stringList" || field.type === "relationMulti" ? [] : field.type === "number" ? null : "";
        continue;
      }

      if (field.type === "relationMulti") {
        // Resolved nested relation arrays come back under a different key
        // than the write field (e.g. "technologies" objects vs.
        // "technology_ids" ids) — relatedKey must be set explicitly per
        // field in lib/admin/resources.ts (naive pluralization is unreliable).
        const relatedKey = field.relatedKey ?? field.key;
        data[field.key] = flattenIds(initialData[relatedKey] as { id: string }[] | undefined);
      } else if (field.type === "media") {
        data[field.key] = initialData[field.key] ?? null;
      } else {
        data[field.key] = initialData[field.key] ?? (field.type === "objectList" || field.type === "stringList" ? [] : "");
      }
    }
  }
  return data;
}

function buildInitialMediaPreviews(config: ResourceConfig, initialData?: Record<string, unknown>): Record<string, string> {
  const previews: Record<string, string> = {};
  if (!initialData) return previews;
  for (const section of config.sections) {
    for (const field of section.fields) {
      if (field.type !== "media") continue;
      const previewKey = field.key.replace(/_media_id$/, "");
      const resolved = initialData[previewKey] as { cloudinary_url?: string } | undefined;
      if (resolved?.cloudinary_url) previews[field.key] = resolved.cloudinary_url;
    }
  }
  return previews;
}

export function CrudForm({ config, initialData, itemId }: Props) {
  const router = useRouter();
  const [formData, setFormData] = useState<Record<string, unknown>>(() => buildInitialFormData(config, initialData));
  const [mediaPreviews, setMediaPreviews] = useState<Record<string, string>>(() => buildInitialMediaPreviews(config, initialData));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function setField(key: string, value: unknown) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});

    // Empty strings for optional fields (dates, urls, numbers) should be
    // omitted/null rather than sent as "" — the backend treats absent vs
    // null vs empty-string differently for optional typed fields.
    const payload: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(formData)) {
      payload[key] = value === "" ? null : value;
    }

    try {
      if (itemId) {
        await updateResource(config, itemId, payload);
      } else {
        await createResource(config, payload);
      }
      router.push(`/admin/${config.key}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!itemId) return;
    if (!confirm(`Delete this ${config.label.toLowerCase()}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteResource(config, itemId);
      router.push(`/admin/${config.key}`);
      router.refresh();
    } catch {
      setError("Failed to delete. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {error && <p className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {config.sections.map((section) => (
        <div key={section.title}>
          <h2 className="mb-4 font-display text-lg font-semibold">{section.title}</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {section.fields.map((field) => {
              const isWide = ["textarea", "markdown", "objectList", "relationMulti"].includes(field.type);
              return (
                <div key={field.key} className={isWide ? "sm:col-span-2" : ""}>
                  <label className="mb-1.5 block text-sm font-medium text-text-primary">
                    {field.label}
                    {field.required && <span className="text-danger"> *</span>}
                  </label>
                  <FormField
                    field={field}
                    value={formData[field.key]}
                    onChange={(v) => setField(field.key, v)}
                    mediaPreview={mediaPreviews[field.key]}
                    onMediaPreviewChange={(url) => setMediaPreviews((prev) => ({ ...prev, [field.key]: url || "" }))}
                  />
                  {field.helpText && field.type !== "boolean" && <p className="mt-1 text-xs text-text-secondary">{field.helpText}</p>}
                  {fieldErrors[field.key] && <p className="mt-1 text-xs text-danger">{fieldErrors[field.key]}</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between border-t border-border pt-6">
        <div>
          {itemId && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-lg border border-danger/30 px-4 py-2.5 text-sm text-danger transition-colors hover:bg-danger/10 disabled:opacity-50 focus-ring"
            >
              <Trash2 size={16} /> {deleting ? "Deleting..." : "Delete"}
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-[color:var(--color-bg)] transition-colors hover:bg-accent-hover disabled:opacity-50 focus-ring"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
