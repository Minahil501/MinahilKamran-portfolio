"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Award, ChevronDown, Github, Linkedin, Mail } from "lucide-react";
import type { CSSProperties } from "react";
import { NavMenu } from "@/components/public/NavMenu";
import type { AboutProfile, SocialLink } from "@/types/content";

const EASE = [0.16, 1, 0.3, 1] as const;

// Per-character reveal for the name — letters build in with a stagger
// rather than the whole word fading in as one block.
const nameContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.15 } },
};
const nameChar = {
  hidden: { opacity: 0, y: 28, rotateX: -50 },
  visible: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.5, ease: EASE } },
};

const RAIN = [
  { left: "15%", duration: "9s", delay: "0s" },
  { left: "38%", duration: "10s", delay: "2s" },
  { left: "62%", duration: "12s", delay: "4.5s" },
  { left: "85%", duration: "13s", delay: "1.5s" },
];

const SOCIAL_ICONS: Record<string, typeof Github> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
  credly: Award,
};

export function Hero({
  about,
  resumeUrl,
  socialLinks = [],
}: {
  about: AboutProfile;
  resumeUrl?: string | null;
  socialLinks?: SocialLink[];
}) {
  return (
    <section id="hero-section" className="sticky top-0 z-0 h-screen overflow-hidden">
      {/* Signature hero background — a layered atmosphere: crossing fog
          glows (fogA/fogB), a panning grid mesh (meshpan), a perspective
          floor grid (gridrun), and falling rain streaks. Deliberate
          exception to DESIGN_SYSTEM.md's "one decorative animation"
          default — all transform/opacity/background-position driven,
          so it stays GPU-cheap. */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
        }}
      >
        <div className="hero-bg-base absolute inset-0" />
        <div className="hero-fog-a" />
        <div className="hero-fog-b" />
        <div className="hero-bg-grid absolute inset-0" />
        <div className="hero-bg-floor" />
        <div className="hero-rain">
          {RAIN.map((drop, i) => (
            <span
              key={i}
              style={
                {
                  "--rain-x": drop.left,
                  "--rain-duration": drop.duration,
                  "--rain-delay": drop.delay,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Nav lives directly on the hero — no separate bar on this page. */}
      <div className="container-content relative z-10 flex items-center justify-between gap-6 py-6">
        <Link
          href="/"
          aria-label="Home"
          className="shrink-0 font-display text-lg font-bold tracking-tight text-text-primary transition-colors hover:text-accent focus-ring"
        >
          minahil<span className="text-accent">.</span>
        </Link>

        <NavMenu resumeUrl={resumeUrl} />
      </div>

      <div className="container-content flex min-h-[85vh] flex-col py-16">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <motion.h1
            variants={nameContainer}
            initial="hidden"
            animate="visible"
            aria-label={about.full_name || "Your Name"}
            className="font-serif text-5xl uppercase tracking-wide text-text-primary [perspective:600px] sm:text-7xl lg:text-8xl"
          >
            {(about.full_name || "Your Name").split(" ").map((word, wi, words) => (
              <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
                {word.split("").map((char, ci) => (
                  <motion.span key={ci} variants={nameChar} className="inline-block">
                    {char}
                  </motion.span>
                ))}
                {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85, ease: EASE }}
            className="mt-5 font-mono text-xs uppercase tracking-[0.3em] text-text-secondary"
          >
            {about.career_direction || "AI Engineer · ML Engineer · Researcher"}
          </motion.p>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0, ease: EASE }}
          className="max-w-sm truncate text-sm leading-relaxed text-text-secondary sm:overflow-visible sm:text-clip sm:whitespace-normal"
        >
          {about.short_intro ||
            "Placeholder introduction — set this from the admin panel under About & Hero."}
        </motion.p>
        <Link
          href="/about"
          className="mt-1.5 font-mono text-xs uppercase tracking-wider text-accent hover:text-accent-hover sm:hidden"
        >
          Read more
        </Link>

        {/* Mobile-only: the icons below are absolutely pinned to the bottom
            of the section for larger screens, where there's headroom below
            the intro text. On short/narrow viewports that intro paragraph
            can wrap tall enough to collide with that fixed position, so
            below sm this row renders in normal flow instead. */}
        <div className="mt-6 flex items-center gap-5 sm:hidden">
          {socialLinks.map((link) => {
            const Icon = SOCIAL_ICONS[link.platform] ?? Github;
            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={link.label ?? link.platform}
                className="text-text-secondary transition-colors hover:text-accent focus-ring"
              >
                <Icon size={18} />
              </a>
            );
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 hidden sm:block">
        <div className="container-content flex justify-end">
          <div className="pointer-events-auto flex flex-col items-center gap-5">
            {socialLinks.map((link) => {
              const Icon = SOCIAL_ICONS[link.platform] ?? Github;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={link.label ?? link.platform}
                  className="text-text-secondary transition-colors hover:text-accent focus-ring"
                >
                  <Icon size={18} />
                </a>
              );
            })}

            <a href="#about" aria-label="Scroll down" className="hero-scroll-glow mt-1 text-accent focus-ring">
              <ChevronDown size={20} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
