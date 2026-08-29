"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";
import type { Paginated } from "@/types/content";
import { MediaUploader } from "@/components/admin/MediaUploader";

interface MediaItem {
  id: string;
  cloudinary_url: string;
  resource_type: string;
  alt_text: string | null;
  created_at: string;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const result = await api.get<Paginated<MediaItem>>("/media", { page_size: 100 }, true);
    setItems(result.items);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this media item? It may be referenced elsewhere.")) return;
    await api.delete(`/media/${id}`, true);
    load();
  }

  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-semibold">Media Library</h1>
      <p className="mb-6 text-sm text-text-secondary">
        Upload here to get a Media ID you can paste into any image field, or use the uploader directly inside a resource&apos;s form.
      </p>

      <div className="mb-8">
        <MediaUploader value={null} previewUrl={null} onChange={() => load()} />
      </div>

      {!loading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <div key={item.id} className="group relative overflow-hidden rounded-lg border border-border">
              {item.resource_type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.cloudinary_url} alt={item.alt_text || ""} className="aspect-square w-full object-cover" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-bg-elevated text-xs text-text-secondary">
                  {item.resource_type.toUpperCase()}
                </div>
              )}
              <button
                onClick={() => handleDelete(item.id)}
                className="absolute right-1 top-1 rounded-full bg-bg/80 p-1.5 text-text-secondary opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                aria-label="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
