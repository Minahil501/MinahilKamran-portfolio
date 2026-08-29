"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { api } from "@/lib/api-client";

interface Settings {
  contact_email: string | null;
  contact_form_enabled: boolean;
  maintenance_mode: boolean;
  analytics_id: string | null;
  theme_default: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<Settings>("/settings/admin", undefined, true).then(setSettings);
  }, []);

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    await api.put("/settings", settings, true);
    setSaving(false);
  }

  if (!settings) return <p className="text-sm text-text-secondary">Loading...</p>;

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-2xl font-semibold">Site Settings</h1>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Contact Email</label>
        <input
          type="email"
          value={settings.contact_email ?? ""}
          onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
          className="w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={settings.contact_form_enabled}
          onChange={(e) => setSettings({ ...settings, contact_form_enabled: e.target.checked })}
        />
        Contact form enabled
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={settings.maintenance_mode}
          onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
        />
        Maintenance mode
      </label>

      <div>
        <label className="mb-1.5 block text-sm font-medium">Default Theme</label>
        <select
          value={settings.theme_default}
          onChange={(e) => setSettings({ ...settings, theme_default: e.target.value })}
          className="rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
        >
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="system">System</option>
        </select>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-[color:var(--color-bg)] transition-colors hover:bg-accent-hover disabled:opacity-50 focus-ring"
      >
        <Save size={16} /> {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
