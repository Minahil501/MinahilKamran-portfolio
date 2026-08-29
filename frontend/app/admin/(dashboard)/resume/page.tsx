"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { MediaUploader } from "@/components/admin/MediaUploader";

interface ResumeInfo {
  media_id: string | null;
  external_url: string | null;
  view_url: string | null;
  download_url: string | null;
}

export default function AdminResumePage() {
  const [resume, setResume] = useState<ResumeInfo | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<ResumeInfo>("/resume").then((r) => {
      setResume(r);
      setUrlInput(r.external_url ?? "");
    });
  }, []);

  async function handleUpload(mediaId: string | null) {
    if (!mediaId) return;
    setSaving(true);
    const updated = await api.put<ResumeInfo>("/resume", { media_id: mediaId }, true);
    setResume(updated);
    setUrlInput(updated.external_url ?? "");
    setSaving(false);
  }

  async function handleSaveUrl() {
    setSaving(true);
    const updated = await api.put<ResumeInfo>("/resume", { external_url: urlInput.trim() || null }, true);
    setResume(updated);
    setSaving(false);
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-2 font-display text-2xl font-semibold">Resume</h1>
      <p className="mb-8 text-sm text-text-secondary">
        Upload a PDF, or link an externally-hosted one (Google Drive, Dropbox, etc.) — either makes it available via the site&apos;s
        View/Download Resume buttons.
      </p>

      {resume?.view_url && (
        <a href={resume.view_url} target="_blank" rel="noreferrer noopener" className="mb-4 block text-sm text-accent hover:text-accent-hover">
          View current resume →
        </a>
      )}

      <MediaUploader value={resume?.media_id} previewUrl={null} onChange={(id) => handleUpload(id)} folder="portfolio/resume" />

      <div className="mt-6">
        <label htmlFor="resume-url" className="mb-1.5 block text-sm text-text-secondary">
          Or paste an external resume URL
        </label>
        <div className="flex gap-2">
          <input
            id="resume-url"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://drive.google.com/..."
            className="w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
          />
          <button
            type="button"
            onClick={handleSaveUrl}
            className="shrink-0 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-[color:var(--color-bg)] transition-colors hover:bg-accent-hover focus-ring"
          >
            Save
          </button>
        </div>
      </div>

      {saving && <p className="mt-2 text-xs text-text-secondary">Saving...</p>}
    </div>
  );
}
