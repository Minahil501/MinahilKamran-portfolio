"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Cloud, Code2, Layers, Server, Terminal, type LucideIcon } from "lucide-react";
import {
  SiAnthropic,
  SiC,
  SiCoursera,
  SiCplusplus,
  SiDocker,
  SiFastapi,
  SiFigma,
  SiFramer,
  SiGithub,
  SiGooglecloud,
  SiHuggingface,
  SiIeee,
  SiJavascript,
  SiJsonwebtokens,
  SiKnime,
  SiLangchain,
  SiMysql,
  SiNextdotjs,
  SiNumpy,
  SiPandas,
  SiPostgresql,
  SiPydantic,
  SiPython,
  SiPytest,
  SiPytorch,
  SiReact,
  SiScikitlearn,
  SiShadcnui,
  SiSqlalchemy,
  SiStreamlit,
  SiSupabase,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { CountUp } from "@/components/ui/CountUp";
import type { AboutProfile, Certification, PublicStats, Skill } from "@/types/content";

const EASE = [0.16, 1, 0.3, 1] as const;
const BEAT_LABELS = ["about", "skills", "stats"] as const;
type Beat = 0 | 1 | 2;

// Real brand logos where one genuinely exists; conceptual/toolless skills
// (REST API, Vector DB, SHAP, AWS, Seaborn, ...) fall back to a category
// icon instead of a misleading logo. Keyed by exact skill name from the CMS.
const SKILL_ICONS: Record<string, IconType> = {
  Python: SiPython,
  "C++": SiCplusplus,
  C: SiC,
  JavaScript: SiJavascript,
  React: SiReact,
  "Next.js": SiNextdotjs,
  "Tailwind CSS": SiTailwindcss,
  "shadcn/ui": SiShadcnui,
  "Framer Motion": SiFramer,
  Streamlit: SiStreamlit,
  FastAPI: SiFastapi,
  PostgreSQL: SiPostgresql,
  MySQL: SiMysql,
  NumPy: SiNumpy,
  Pandas: SiPandas,
  "Scikit-learn": SiScikitlearn,
  TensorFlow: SiTensorflow,
  PyTorch: SiPytorch,
  LangChain: SiLangchain,
  "Hugging Face": SiHuggingface,
  "Git / GitHub": SiGithub,
  KNIME: SiKnime,
  GCP: SiGooglecloud,
  Vercel: SiVercel,
  Figma: SiFigma,
  TypeScript: SiTypescript,
  Pydantic: SiPydantic,
  SQLAlchemy: SiSqlalchemy,
  Docker: SiDocker,
  pytest: SiPytest,
  "JWT Authentication": SiJsonwebtokens,
  Supabase: SiSupabase,
};

// Official brand hex per simple-icons — verified via `npm ls simple-icons`
// lookup, not guessed. GitHub's real color (#181717) is near-black and
// invisible on this site's dark background, so it's the one deliberate
// override (light neutral instead of the true brand black) — applied to
// every other near-black/white mark here too (shadcn/ui, Next.js, Vercel).
const SKILL_COLORS: Record<string, string> = {
  Python: "#3776AB",
  "C++": "#00599C",
  C: "#A8B9CC",
  JavaScript: "#F7DF1E",
  React: "#61DAFB",
  "Next.js": "#E6EDF3",
  "Tailwind CSS": "#06B6D4",
  "shadcn/ui": "#E6EDF3",
  "Framer Motion": "#0055FF",
  Streamlit: "#FF4B4B",
  FastAPI: "#009688",
  PostgreSQL: "#4169E1",
  MySQL: "#4479A1",
  NumPy: "#013243",
  Pandas: "#150458",
  "Scikit-learn": "#F7931E",
  TensorFlow: "#FF6F00",
  PyTorch: "#EE4C2C",
  LangChain: "#7FC8FF",
  "Hugging Face": "#FFD21E",
  "Git / GitHub": "#E6EDF3",
  KNIME: "#FDD800",
  GCP: "#4285F4",
  Vercel: "#E6EDF3",
  Figma: "#F24E1E",
  TypeScript: "#3178C6",
  Pydantic: "#E92063",
  SQLAlchemy: "#D71F00",
  Docker: "#2496ED",
  pytest: "#0A9EDC",
  "JWT Authentication": "#E6EDF3",
  Supabase: "#3ECF8E",
};

const CATEGORY_LABEL: Record<string, string> = {
  languages: "Languages",
  frontend: "Frontend",
  backend_db: "Backend & DB",
  data_ai_ml: "Data Science & AI/ML",
  deployment_tools: "Deployment & Tools",
  other: "Other",
};

const CATEGORY_FALLBACK_ICON: Record<string, LucideIcon> = {
  languages: Terminal,
  frontend: Code2,
  backend_db: Server,
  data_ai_ml: Layers,
  deployment_tools: Cloud,
  other: Layers,
};

// Same categorical palette validated earlier this session against this
// site's actual dark surface (#000A0C) via the dataviz skill's CVD/contrast
// checker — reused here to tint the fallback (non-brand) icons, so skills
// without a real logo still visually cluster by domain.
const CATEGORY_ACCENT: Record<string, string> = {
  languages: "#008300",
  frontend: "#d55181",
  backend_db: "#3987e5",
  data_ai_ml: "#d95926",
  deployment_tools: "#c98500",
  other: "#9085e9",
};

const CATEGORY_ORDER = ["languages", "frontend", "backend_db", "data_ai_ml", "deployment_tools", "other"];

// "Certified By" strip — one badge per real issuing organization, matched
// against certification.issuing_organization so it only shows brands you
// actually hold a credential from. AWS/Oracle/IBM/Harvard have no dedicated
// logo in simple-icons (their brand guidelines exclude third-party logo
// packs), so those render as a clean wordmark instead of a wrong/missing icon.
const CERTIFIER_BRANDS: { test: RegExp; label: string; Icon?: IconType }[] = [
  { test: /amazon web services|\baws\b/i, label: "AWS" },
  { test: /oracle/i, label: "Oracle" },
  { test: /harvard/i, label: "Harvard" },
  { test: /\bibm\b/i, label: "IBM" },
  { test: /coursera/i, label: "Coursera", Icon: SiCoursera },
  { test: /anthropic/i, label: "Anthropic", Icon: SiAnthropic },
  { test: /ieee/i, label: "IEEE", Icon: SiIeee },
];

function matchCertifierBrands(certifications: Certification[]) {
  const orgs = certifications.map((c) => c.issuing_organization);
  return CERTIFIER_BRANDS.filter((brand) => orgs.some((org) => brand.test.test(org)));
}

function groupByCategoryOrdered(skills: Skill[]) {
  const groups = new Map<string, Skill[]>();
  for (const category of CATEGORY_ORDER) {
    const items = skills.filter((s) => s.category === category);
    if (items.length) groups.set(category, items);
  }
  return groups;
}

// Every tile maps to a real computed field from /api/v1/stats — see
// docs/API.md#apiv1stats-computed-not-hard-coded. A stat only renders if the
// backend actually returned it (no fabricated defaults).
function buildStatTiles(stats: PublicStats) {
  const tiles: { label: string; value: number }[] = [];
  if (stats.domain_projects_count) tiles.push({ label: "Domain Projects", value: stats.domain_projects_count });
  if (stats.projects_count) tiles.push({ label: "Total Projects", value: stats.projects_count });
  if (stats.publications_count) tiles.push({ label: "Publications", value: stats.publications_count });
  if (stats.certifications_count) tiles.push({ label: "Certifications", value: stats.certifications_count });
  if (stats.experiences_count) tiles.push({ label: "Experiences", value: stats.experiences_count });
  if (stats.mentoring_milestones_count) tiles.push({ label: "Mentoring Milestones", value: stats.mentoring_milestones_count });
  if (stats.leadership_roles_count) tiles.push({ label: "Leadership Roles", value: stats.leadership_roles_count });
  return tiles;
}

export function AboutSection({
  about,
  skills = [],
  stats,
  certifications = [],
}: {
  about: AboutProfile;
  skills?: Skill[];
  stats?: PublicStats;
  certifications?: Certification[];
}) {
  const [beat, setBeat] = useState<Beat>(0);

  // The "Skills" nav link points at #skills — since this section's tabs are
  // client-side state, not separate routes, open straight to that beat
  // instead of just scrolling near it and leaving the visitor on "About".
  useEffect(() => {
    if (window.location.hash === "#skills") {
      const index = BEAT_LABELS.indexOf("skills");
      if (index >= 0) setBeat(index as Beat);
    }
  }, []);

  const skillGroups = groupByCategoryOrdered(skills);
  const certifierBrands = matchCertifierBrands(certifications);
  const statTiles = stats ? buildStatTiles(stats) : [];

  function advance() {
    setBeat((b) => ((b + 1) % BEAT_LABELS.length) as Beat);
  }

  return (
    <section id="about" className="relative z-10" style={{ backgroundColor: "var(--color-bg)" }}>
      {/* Anchor target for the navbar's "Skills" link (/#skills) — this
          section's tabs are client-side state, not a route, so without a
          real #skills element the browser's native hash-scroll has nothing
          to land on and just jumps to the page top instead. */}
      <span id="skills" className="absolute top-0" aria-hidden="true" />
      {/* Echoes the hero's glow for a short distance so the handoff from its
          animated atmosphere isn't an instant cut to flat dark — fades out
          well before the fold, section stays flat/dark everywhere else. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px]"
        style={{
          background: "radial-gradient(ellipse 60% 100% at 50% 0%, var(--color-bg-elevated) 0%, transparent 100%)",
          opacity: 0.5,
        }}
        aria-hidden="true"
      />
      {/* Same stationary scene throughout — tap anywhere to cycle through
          About → Skills → Stats; the background never moves. The whole
          scene itself scales + rises into place as it enters the viewport,
          so the handoff from the hero doesn't just cut. */}
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Show ${BEAT_LABELS[(beat + 1) % BEAT_LABELS.length]}`}
        onClick={advance}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") advance();
        }}
        initial={{ opacity: 0, scale: 0.94, y: 60 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 0.9, ease: EASE }}
        className="focus-ring relative flex h-[950px] max-h-[100dvh] cursor-pointer items-center overflow-y-auto bg-bg"
      >
        <div className="container-content relative w-full py-16">
          <AnimatePresence mode="wait">
            {beat === 0 && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="flex flex-col items-center gap-3 text-center"
              >
                <SectionHeader
                  eyebrow="About"
                  title="A bit about my journey"
                  tight
                />
                {(() => {
                  const bioText =
                    about.bio_markdown ||
                    "This is where your story lives: how you got into Computer Science, what pulled you toward AI/ML and research, and where you're headed next.";
                  const bioParagraphs = bioText.split(/\n\s*\n/);
                  const bioPreview = bioParagraphs.slice(0, 3).join("\n\n");
                  const bioIsLong = bioParagraphs.length > 3;
                  return (
                    <>
                      {/* Mobile: a 3-paragraph preview with a "Read more" out
                          to the full /about page — the full bio can run long
                          enough that it dominates the whole screen here. */}
                      <div className="max-w-2xl sm:hidden">
                        <MarkdownContent className="text-sm text-text-secondary" content={bioPreview} />
                        {bioIsLong && (
                          <Link
                            href="/about"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-3 inline-block font-mono text-xs uppercase tracking-wider text-accent hover:text-accent-hover"
                          >
                            Read more
                          </Link>
                        )}
                      </div>
                      <MarkdownContent className="hidden max-w-2xl text-sm text-text-secondary sm:block" content={bioText} />
                    </>
                  );
                })()}

                {certifierBrands.length > 0 && (
                  <div className="about-marquee w-full max-w-xl">
                    <p className="mb-4 font-mono text-xs uppercase tracking-wider" style={{ color: "var(--color-accent)" }}>
                      Certified By
                    </p>
                    <div
                      className="relative overflow-hidden"
                      style={{
                        maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
                        WebkitMaskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
                      }}
                    >
                      <div className="about-marquee-track flex w-max items-center gap-10">
                        {[...certifierBrands, ...certifierBrands].map((brand, i) => (
                          <Link
                            key={`${brand.label}-${i}`}
                            href="/certifications"
                            onClick={(e) => e.stopPropagation()}
                            className="flex shrink-0 items-center gap-2 text-text-primary opacity-70 transition-opacity hover:opacity-100 focus-ring"
                          >
                            {brand.Icon && <brand.Icon size={18} aria-hidden="true" />}
                            <span className="whitespace-nowrap text-sm font-semibold">{brand.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-10">
                  {about.location && (
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--color-accent)" }}>
                        Location
                      </p>
                      <p className="mt-1 text-sm">{about.location}</p>
                    </div>
                  )}
                  {about.career_direction && (
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--color-accent)" }}>
                        Focus
                      </p>
                      <p className="mt-1 text-sm">{about.career_direction}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {beat === 1 && (
              <motion.div
                key="skills"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <SectionHeader
                  eyebrow="Skills"
                  title="What I work with"
                  description={about.headline || undefined}
                  align="center"
                />
                <div className="mx-auto flex max-w-4xl flex-col gap-y-5">
                  {(() => {
                    let i = 0;
                    return Array.from(skillGroups.entries()).map(([category, items]) => (
                      <div key={category} className="flex flex-col items-center gap-4">
                        <p
                          className="text-xs font-semibold uppercase tracking-wider"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--color-accent)" }}
                        >
                          {CATEGORY_LABEL[category] ?? category}
                        </p>
                        {/* Wrapped grid at sm+; on phones this same list of icons could
                            run 20+ items and turn the tab into a very long scroll —
                            a single horizontal-scroll strip per category keeps each
                            category to one compact row instead. */}
                        <div className="mt-1 flex snap-x snap-mandatory gap-4 self-stretch overflow-x-auto px-1 pb-1 sm:flex-wrap sm:justify-center sm:gap-x-6 sm:gap-y-6 sm:self-auto sm:overflow-visible sm:px-0 sm:pb-0">
                          {items.map((skill) => {
                            const Icon = SKILL_ICONS[skill.name] ?? CATEGORY_FALLBACK_ICON[category] ?? Layers;
                            const color = SKILL_ICONS[skill.name] ? SKILL_COLORS[skill.name] : CATEGORY_ACCENT[category];
                            const delay = i++ * 0.02;
                            return (
                              <motion.div
                                key={skill.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay, ease: EASE }}
                                whileHover={{ y: -3 }}
                                className="flex w-16 shrink-0 snap-start flex-col items-center gap-2"
                              >
                                <div
                                  className="flex size-12 items-center justify-center rounded-xl border border-border bg-bg-elevated transition-colors hover:border-accent"
                                  style={{ color }}
                                >
                                  <Icon size={22} aria-hidden="true" />
                                </div>
                                <span className="text-center text-[11px] leading-tight text-text-secondary">{skill.name}</span>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </motion.div>
            )}

            {beat === 2 && (
              <motion.div
                key="stats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <SectionHeader eyebrow="By the numbers" title="Where the work adds up" align="center" />
                {statTiles.length === 0 ? (
                  <p className="text-center text-sm text-text-secondary">No stats available yet.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                    {statTiles.map((tile) => (
                      <div key={tile.label} className="text-center">
                        <p className="font-display text-4xl font-semibold text-accent sm:text-5xl">
                          <CountUp value={tile.value} suffix="+" />
                        </p>
                        <p className="mt-2 text-xs text-text-secondary sm:text-sm">{tile.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step indicator — also tappable, doesn't bubble the section's own toggle */}
          <div className="mt-10 flex justify-center gap-2">
            {BEAT_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                aria-label={`Show ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setBeat(i as Beat);
                }}
                className={`h-1.5 rounded-full transition-all focus-ring ${
                  beat === i ? "w-6 bg-accent" : "w-1.5 bg-border"
                }`}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
