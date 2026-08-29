import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { getAbout } from "@/lib/content-api";

export const metadata: Metadata = { title: "About" };

// Full-page version of the homepage About beat, reachable from the
// "Read more" links there — the homepage now shows a mobile-only
// truncated preview (Hero's short_intro, About's first 3 paragraphs)
// rather than the full bio, so there needs to be somewhere for that
// to actually expand out to.
export default async function AboutPage() {
  const about = await getAbout();

  return (
    <div className="container-content max-w-2xl py-24">
      <SectionHeader eyebrow="About" title="A bit about my journey" tight />
      <MarkdownContent
        className="text-sm text-text-secondary"
        content={
          about.bio_markdown ||
          "This is where your story lives: how you got into Computer Science, what pulled you toward AI/ML and research, and where you're headed next."
        }
      />
      {(about.location || about.career_direction) && (
        <div className="mt-10 flex flex-wrap gap-10 border-t border-border pt-8">
          {about.location && (
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent">Location</p>
              <p className="mt-1 text-sm">{about.location}</p>
            </div>
          )}
          {about.career_direction && (
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent">Focus</p>
              <p className="mt-1 text-sm">{about.career_direction}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
