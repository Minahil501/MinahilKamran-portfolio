"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";

interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  category?: string;
}

const TECH_CATEGORIES = ["ai_ml", "genai", "dev", "data", "cloud", "programming", "other"];

function TaxonomySection({ title, endpoint, withCategory }: { title: string; endpoint: string; withCategory?: boolean }) {
  const [items, setItems] = useState<TaxonomyItem[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(TECH_CATEGORIES[0]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const data = await api.get<TaxonomyItem[]>(endpoint);
    setItems(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await api.post(endpoint, withCategory ? { name, category } : { name }, true);
    setName("");
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item?")) return;
    await api.delete(`${endpoint}/${id}`, true);
    load();
  }

  return (
    <div>
      <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>
      {!loading && (
        <div className="mb-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs">
              {item.name}
              <button onClick={() => handleDelete(item.id)} className="text-text-secondary hover:text-danger">
                <Trash2 size={12} />
              </button>
            </span>
          ))}
          {items.length === 0 && <p className="text-xs text-text-secondary">None yet.</p>}
        </div>
      )}
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Add ${title.toLowerCase().slice(0, -1)}...`}
          className="flex-1 rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring"
        />
        {withCategory && (
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring">
            {TECH_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm text-[color:var(--color-bg)] hover:bg-accent-hover">
          <Plus size={14} /> Add
        </button>
      </form>
    </div>
  );
}

export default function AdminTaxonomyPage() {
  return (
    <div className="max-w-2xl space-y-10">
      <h1 className="font-display text-2xl font-semibold">Technologies &amp; Tags</h1>
      <TaxonomySection title="Technologies" endpoint="/technologies" withCategory />
      <TaxonomySection title="Tags" endpoint="/tags" />
      <TaxonomySection title="Project Categories" endpoint="/project-categories" />
    </div>
  );
}
