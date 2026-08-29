"use client";

import { Plus, Trash2 } from "lucide-react";
import type { FieldConfig } from "@/types/admin";

interface Props {
  itemFields: FieldConfig[];
  value: Record<string, unknown>[];
  onChange: (items: Record<string, unknown>[]) => void;
}

// Renders a dynamic "add/remove row" list of small sub-objects — e.g.
// project features, results, team members, responsibilities. On save the
// whole list is replaced wholesale (see backend's ChildListField), which
// matches this simple UX: no per-row save, just edit-and-submit the form.
export function ObjectListField({ itemFields, value, onChange }: Props) {
  function updateItem(index: number, key: string, itemValue: unknown) {
    const next = value.map((item, i) => (i === index ? { ...item, [key]: itemValue } : item));
    onChange(next);
  }

  function addItem() {
    const blank: Record<string, unknown> = {};
    for (const f of itemFields) blank[f.key] = f.type === "boolean" ? false : "";
    onChange([...value, blank]);
  }

  function removeItem(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {value.map((item, index) => (
        <div key={index} className="flex items-start gap-2 rounded-lg border border-border p-3">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {itemFields.map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs text-text-secondary">{field.label}</label>
                {field.type === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={Boolean(item[field.key])}
                    onChange={(e) => updateItem(index, field.key, e.target.checked)}
                    className="h-4 w-4 rounded border-border"
                  />
                ) : (
                  <input
                    type="text"
                    value={String(item[field.key] ?? "")}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    className="w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-sm focus-ring"
                  />
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => removeItem(index)}
            aria-label="Remove item"
            className="mt-1 text-text-secondary transition-colors hover:text-danger"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-2 text-xs text-text-secondary transition-colors hover:bg-white/5"
      >
        <Plus size={14} /> Add
      </button>
    </div>
  );
}
