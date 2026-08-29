"use client";

import { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { api } from "@/lib/api-client";

interface SignUploadResponse {
  timestamp: number;
  signature: string;
  api_key: string;
  cloud_name: string;
  folder: string;
}

interface MediaRecord {
  id: string;
  cloudinary_url: string;
}

interface Props {
  value?: string | null; // media id
  previewUrl?: string | null;
  onChange: (mediaId: string | null, previewUrl: string | null) => void;
  folder?: string;
}

// Real Cloudinary signed-upload flow, per docs/ARCHITECTURE.md#media-storage-architecture:
// browser -> POST /media/sign-upload (backend signs, secret never leaves server)
// browser -> POST directly to Cloudinary with the signed params
// browser -> POST /media (backend persists the resulting URL/metadata)
export function MediaUploader({ value, previewUrl, onChange, folder = "portfolio" }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const signed = await api.post<SignUploadResponse>("/media/sign-upload", { folder }, true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signed.api_key);
      formData.append("timestamp", String(signed.timestamp));
      formData.append("signature", signed.signature);
      formData.append("folder", signed.folder);

      let cloudinaryRes: Response;
      try {
        cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloud_name}/auto/upload`, {
          method: "POST",
          body: formData,
        });
      } catch (networkErr) {
        throw new Error(
          `Could not reach Cloudinary from the browser: ${networkErr instanceof Error ? networkErr.message : String(networkErr)}`
        );
      }
      if (!cloudinaryRes.ok) {
        const body = await cloudinaryRes.json().catch(() => null);
        throw new Error(`Cloudinary rejected the upload (${cloudinaryRes.status}): ${body?.error?.message || "unknown reason"}`);
      }
      const cloudinaryData = await cloudinaryRes.json();

      const media = await api.post<MediaRecord>(
        "/media",
        {
          cloudinary_public_id: cloudinaryData.public_id,
          cloudinary_url: cloudinaryData.secure_url,
          resource_type: cloudinaryData.resource_type === "raw" ? "pdf" : cloudinaryData.resource_type,
          width: cloudinaryData.width,
          height: cloudinaryData.height,
          file_size_bytes: cloudinaryData.bytes,
        },
        true
      );

      onChange(media.id, media.cloudinary_url);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Media upload failed:", err);
      setError(err instanceof Error ? err.message : "Upload failed. Check your Cloudinary configuration and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {previewUrl ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Uploaded preview" className="h-28 w-28 rounded-lg border border-border object-cover" />
          <button
            type="button"
            onClick={() => onChange(null, null)}
            aria-label="Remove image"
            className="absolute -right-2 -top-2 rounded-full bg-bg-elevated p-1 text-text-secondary shadow hover:text-danger"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-text-secondary transition-colors hover:bg-white/5">
          <UploadCloud size={20} />
          <span className="text-xs">{uploading ? "Uploading..." : "Upload"}</span>
          <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleFileChange} disabled={uploading} />
        </label>
      )}
      {value && !previewUrl && <p className="mt-1 font-mono text-xs text-text-secondary">Media ID: {value}</p>}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
