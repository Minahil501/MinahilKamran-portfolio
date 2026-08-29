import type { Metadata } from "next";
import { FitScannerClient } from "@/components/public/FitScannerClient";
import type { SocialLink } from "@/types/content";

export const metadata: Metadata = {
  title: "Fit Scanner",
  description: "Paste a job description and see which of my projects, skills, and experience are the strongest fit.",
};

async function getContactEmail(): Promise<string | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/social-links`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    const links: SocialLink[] = await res.json();
    const emailLink = links.find((l) => l.platform === "email");
    return emailLink?.url.replace(/^mailto:/, "") ?? null;
  } catch {
    return null;
  }
}

async function getResumeViewUrl(): Promise<string | null> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/resume`, {
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.view_url ?? null;
  } catch {
    return null;
  }
}

export default async function FitScannerPage() {
  const [contactEmail, resumeViewUrl] = await Promise.all([getContactEmail(), getResumeViewUrl()]);
  return <FitScannerClient contactEmail={contactEmail} resumeViewUrl={resumeViewUrl} />;
}
