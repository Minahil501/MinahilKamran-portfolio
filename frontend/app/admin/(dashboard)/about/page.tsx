"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { MediaUploader } from "@/components/admin/MediaUploader";

interface AboutForm {
  full_name: string;
  headline: string;
  short_intro: string;
  bio_markdown: string;
  location: string;
  career_direction: string;
  profile_image_media_id: string | null;
  resume_media_id: string | null;
  meta_title: string;
  meta_description: string;
}

const EMPTY: AboutForm = {
  full_name: "",
  headline: "",
  short_intro: "",
  bio_markdown: "",
  location: "",
  career_direction: "",
  profile_image_media_id: null,
  resume_media_id: null,
  meta_title: "",
  meta_description: "",
};

export default function AdminAboutPage() {
  const [form, setForm] = useState<AboutForm>(EMPTY);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Record<string, unknown>>("/about")
      .then((data) => {
        setForm({
          full_name: (data.full_name as string) || "",
          headline: (data.headline as string) || "",
          short_intro: (data.short_intro as string) || "",
          bio_markdown: (data.bio_markdown as string) || "",
          location: (data.location as string) || "",
          career_direction: (data.career_direction as string) || "",
          profile_image_media_id: (data.profile_image as { id: string } | null)?.id ?? null,
          resume_media_id: null,
          meta_title: (data.meta_title as string) || "",
          meta_description: (data.meta_description as string) || "",
        });
        setProfileImagePreview((data.profile_image as { cloudinary_url: string } | null)?.cloudinary_url ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof AboutForm>(key: K, value: AboutForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload: Record<string, unknown> = { ...form };
      if (!payload.resume_media_id) delete payload.resume_media_id;
      await api.put("/about", payload, true);
      setMessage("Saved.");
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-text-secondary">Loading...</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="mb-8 font-display text-2xl font-semibold">About &amp; Hero</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="Profile Photo">
          <MediaUploader
            value={form.profile_image_media_id}
            previewUrl={profileImagePreview}
            onChange={(id, url) => {
              set("profile_image_media_id", id);
              setProfileImagePreview(url);
            }}
          />
        </Field>
        <Field label="Full Name">
          <Input value={form.full_name} onChange={(v) => set("full_name", v)} />
        </Field>
        <Field label="Headline" helpText="Your professional title/positioning line shown in the hero.">
          <Input value={form.headline} onChange={(v) => set("headline", v)} />
        </Field>
        <Field label="Career Direction" helpText="Short eyebrow line above your name, e.g. 'AI/ML Engineer · Researcher'.">
          <Input value={form.career_direction} onChange={(v) => set("career_direction", v)} />
        </Field>
        <Field label="Short Intro" helpText="1-2 sentence value proposition shown in the hero.">
          <Textarea rows={3} value={form.short_intro} onChange={(v) => set("short_intro", v)} />
        </Field>
        <Field label="Bio" helpText="Full About section content. Markdown supported.">
          <Textarea rows={8} value={form.bio_markdown} onChange={(v) => set("bio_markdown", v)} />
        </Field>
        <Field label="Location">
          <Input value={form.location} onChange={(v) => set("location", v)} />
        </Field>
        <Field label="SEO Meta Title">
          <Input value={form.meta_title} onChange={(v) => set("meta_title", v)} />
        </Field>
        <Field label="SEO Meta Description">
          <Textarea rows={2} value={form.meta_description} onChange={(v) => set("meta_description", v)} />
        </Field>

        {message && <p className="text-sm text-text-secondary">{message}</p>}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-[color:var(--color-bg)] transition-colors hover:bg-accent-hover disabled:opacity-50 focus-ring"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, helpText, children }: { label: string; helpText?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-text-primary">{label}</label>
      {children}
      {helpText && <p className="mt-1 text-xs text-text-secondary">{helpText}</p>}
    </div>
  );
}

function Input({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
    />
  );
}

function Textarea({ value, onChange, rows }: { value: string; onChange: (v: string) => void; rows: number }) {
  return (
    <textarea
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      className="w-full resize-y rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
    />
  );
}
