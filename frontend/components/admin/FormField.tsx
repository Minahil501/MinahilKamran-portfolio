"use client";

import type { FieldConfig } from "@/types/admin";
import { RelationMultiSelect } from "@/components/admin/RelationMultiSelect";
import { ObjectListField } from "@/components/admin/ObjectListField";
import { StringListField } from "@/components/admin/StringListField";
import { MediaUploader } from "@/components/admin/MediaUploader";

interface Props {
  field: FieldConfig;
  value: unknown;
  onChange: (value: unknown) => void;
  mediaPreview?: string | null;
  onMediaPreviewChange?: (url: string | null) => void;
}

const baseInputClass = "w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring";

export function FormField({ field, value, onChange, mediaPreview, onMediaPreviewChange }: Props) {
  switch (field.type) {
    case "text":
    case "url":
      return (
        <input
          type={field.type === "url" ? "url" : "text"}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          required={field.required}
          className={baseInputClass}
        />
      );

    case "number":
      return (
        <input
          type="number"
          value={value === null || value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className={baseInputClass}
        />
      );

    case "date":
      return (
        <input
          type="date"
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          required={field.required}
          className={baseInputClass}
        />
      );

    case "textarea":
    case "markdown":
      return (
        <textarea
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows={field.type === "markdown" ? 8 : 4}
          required={field.required}
          placeholder={field.type === "markdown" ? "Markdown supported" : undefined}
          // NOTE: Tailwind's JIT scanner only picks up complete class-name
          // literals, so this branches on full strings rather than
          // interpolating "font-" + x — a template-built class name
          // wouldn't reliably end up in the generated CSS.
          className={`${baseInputClass} resize-y ${field.type === "markdown" ? "font-mono" : "font-body"}`}
        />
      );

    case "boolean":
      return (
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <span className="text-sm text-text-secondary">{field.helpText || "Enabled"}</span>
        </label>
      );

    case "select":
      return (
        <select value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} className={baseInputClass}>
          <option value="" disabled>
            Select...
          </option>
          {field.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );

    case "relationMulti":
      return (
        <RelationMultiSelect
          endpoint={field.optionsEndpoint || ""}
          labelKey={field.optionLabelKey}
          value={(value as string[]) ?? []}
          onChange={onChange}
        />
      );

    case "stringList":
      return <StringListField value={(value as string[]) ?? []} onChange={onChange} placeholder={field.placeholder} />;

    case "objectList":
      return (
        <ObjectListField
          itemFields={field.itemFields ?? []}
          value={(value as Record<string, unknown>[]) ?? []}
          onChange={onChange}
        />
      );

    case "media":
      return (
        <MediaUploader
          value={(value as string) ?? null}
          previewUrl={mediaPreview}
          onChange={(mediaId, previewUrl) => {
            onChange(mediaId);
            onMediaPreviewChange?.(previewUrl);
          }}
        />
      );

    default:
      return null;
  }
}
