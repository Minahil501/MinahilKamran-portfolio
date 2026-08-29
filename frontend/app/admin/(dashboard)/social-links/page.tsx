"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";

interface SocialLinkAdmin {
  id: string;
  platform: string;
  url: string;
  label: string | null;
  display_order: number;
  is_visible: boolean;
}

const PLATFORMS = ["linkedin", "github", "twitter", "email", "other"];

export default function AdminSocialLinksPage() {
  const [links, setLinks] = useState<SocialLinkAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLink, setNewLink] = useState({ platform: "linkedin", url: "", label: "" });

  async function load() {
    setLoading(true);
    const data = await api.get<SocialLinkAdmin[]>("/social-links", { include_hidden: true }, true);
    setLinks(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newLink.url) return;
    await api.post("/social-links", { ...newLink, is_visible: true, display_order: links.length }, true);
    setNewLink({ platform: "linkedin", url: "", label: "" });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this link?")) return;
    await api.delete(`/social-links/${id}`, true);
    load();
  }

  async function toggleVisible(link: SocialLinkAdmin) {
    await api.put(`/social-links/${link.id}`, { is_visible: !link.is_visible }, true);
    load();
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 font-display text-2xl font-semibold">Social Links</h1>

      {!loading && (
        <div className="mb-8 space-y-2">
          {links.map((link) => (
            <div key={link.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium capitalize">{link.platform}</p>
                <p className="text-xs text-text-secondary">{link.url}</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-text-secondary">
                  <input type="checkbox" checked={link.is_visible} onChange={() => toggleVisible(link)} />
                  Visible
                </label>
                <button onClick={() => handleDelete(link.id)} className="text-text-secondary hover:text-danger">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-border p-4">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Platform</label>
          <select
            value={newLink.platform}
            onChange={(e) => setNewLink((p) => ({ ...p, platform: e.target.value }))}
            className="rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-xs text-text-secondary">URL</label>
          <input
            type="url"
            required
            value={newLink.url}
            onChange={(e) => setNewLink((p) => ({ ...p, url: e.target.value }))}
            className="w-full rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm focus-ring"
          />
        </div>
        <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-[color:var(--color-bg)] hover:bg-accent-hover">
          <Plus size={14} /> Add
        </button>
      </form>
    </div>
  );
}
