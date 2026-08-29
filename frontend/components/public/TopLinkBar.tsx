import { TopLinkBarNav } from "@/components/public/TopLinkBarNav";

async function getResumeUrl(): Promise<string | null> {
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

// Site-wide top nav — transparent over the hero, solid once scrolled past
// (see TopLinkBarNav). Formerly the hero's own bottom link strip, promoted
// to the persistent header so every page has navigation, not just the homepage.
export async function TopLinkBar() {
  const resumeUrl = await getResumeUrl();
  return <TopLinkBarNav resumeUrl={resumeUrl} />;
}
