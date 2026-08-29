import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TimelineRail } from "@/components/public/TimelineRail";
import { getTimeline } from "@/lib/content-api";

export const metadata: Metadata = { title: "My Journey" };

export default async function TimelinePage() {
  const { items: events } = await getTimeline("?page_size=100");

  return (
    <div className="container-content max-w-3xl py-24">
      <SectionHeader
        eyebrow="My Journey"
        title="From CS student to AI/ML builder"
        description="A curated timeline of milestones — not a raw list of every course taken, but the moments that shaped this path."
      />
      <TimelineRail events={events} />
    </div>
  );
}
