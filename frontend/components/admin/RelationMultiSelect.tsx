"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { api } from "@/lib/api-client";

interface RelationOption {
  id: string;
  [key: string]: unknown;
}

interface Props {
  endpoint: string; // public GET endpoint, e.g. "/technologies"
  labelKey?: string; // defaults to "name"
  value: string[];
  onChange: (ids: string[]) => void;
}

export function RelationMultiSelect({ endpoint, labelKey = "name", value, onChange }: Props) {
  const [options, setOptions] = useState<RelationOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await api.get<RelationOption[] | { items: RelationOption[] }>(endpoint);
        const list = Array.isArray(result) ? result : result.items;
        if (!cancelled) setOptions(list);
      } catch {
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  function toggle(id: string) {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id));
    } else {
      onChange([...value, id]);
    }
  }

  const selectedOptions = options.filter((o) => value.includes(o.id));

  if (loading) return <p className="text-xs text-text-secondary">Loading options...</p>;

  return (
    <div>
      {selectedOptions.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {selectedOptions.map((opt) => (
            <span key={opt.id} className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs text-accent">
              {String(opt[labelKey] ?? opt.id)}
              <button type="button" onClick={() => toggle(opt.id)} aria-label={`Remove ${String(opt[labelKey])}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="max-h-40 overflow-y-auto rounded-lg border border-border p-2">
        {options.length === 0 ? (
          <p className="px-1 py-1 text-xs text-text-secondary">No options available yet — add some first.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {options.map((opt) => {
              const selected = value.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggle(opt.id)}
                  className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                    selected ? "bg-accent text-[color:var(--color-bg)]" : "bg-white/5 text-text-secondary hover:bg-white/10"
                  }`}
                >
                  {String(opt[labelKey] ?? opt.id)}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
