import { Hero } from "@/components/public/Hero";
import { AboutSection } from "@/components/public/AboutSection";
import { FeaturedProjects } from "@/components/public/FeaturedProjects";
import { FitScannerTeaser } from "@/components/public/FitScannerTeaser";
import { MyJourney } from "@/components/public/MyJourney";
import { ContactSection } from "@/components/public/ContactSection";
import {
  getAbout,
  getAchievements,
  getCertifications,
  getExperiences,
  getLeadership,
  getProjects,
  getPublications,
  getPublicStats,
  getSkills,
} from "@/lib/content-api";

// Homepage composition mirrors docs/CONTENT_MODEL.md#homepage-composition —
// a curated trailer through Featured content only; every section links out
// to its full archive page for visitors who want depth.
export default async function HomePage() {
  const [
    about,
    stats,
    resumeInfo,
    socialLinks,
    allProjects,
    skills,
    experiences,
    leadership,
    achievements,
    publications,
    allCertifications,
  ] = await Promise.all([
    getAbout(),
    getPublicStats(),
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/resume`, { next: { revalidate: 600 } })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/social-links`, { next: { revalidate: 600 } })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []),
    getProjects("?page_size=50&sort=display_order"),
    getSkills("?featured_only=true"),
    getExperiences("?page_size=50&sort=display_order"),
    getLeadership("?page_size=50&sort=display_order"),
    getAchievements("?page_size=50&sort=display_order"),
    getPublications("?page_size=50&sort=display_order"),
    getCertifications("?page_size=50&sort=display_order"),
  ]);

  return (
    <>
      {/* Scopes Hero's sticky pin to just this pair — its containing block
          is this div (roughly Hero-height + About-height), not the whole
          page, so it releases right after About instead of staying pinned
          (and painting over) every section for the rest of the scroll. */}
      <div className="relative">
        <Hero about={about} resumeUrl={resumeInfo?.view_url} socialLinks={socialLinks} />
        <AboutSection about={about} skills={skills} stats={stats} certifications={allCertifications.items} />
      </div>
      <FeaturedProjects projects={allProjects.items} publications={publications.items} />
      <MyJourney experiences={experiences.items} leadership={leadership.items} achievements={achievements.items} />
      <FitScannerTeaser />
      <ContactSection socialLinks={socialLinks} />
    </>
  );
}
