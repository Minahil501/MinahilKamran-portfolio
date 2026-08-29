import Link from "next/link";
import type { CSSProperties } from "react";

// Scoped, self-contained palette for this section only — mirrors the
// pattern used by FeaturedProjects/MyJourney/ContactSection.
const FS_VARS: CSSProperties = {
  ["--fs-bg" as string]: "#000A0C",
  ["--fs-heading" as string]: "#F2F7F7",
  ["--fs-body" as string]: "#8B9C9C",
  ["--fs-label" as string]: "#5F7072",
  ["--fs-highlight" as string]: "#D7E0E0",
};

export function FitScannerTeaser() {
  return (
    <section style={{ ...FS_VARS, backgroundColor: "var(--fs-bg)" }}>
      <div className="container-content py-16">
        <Link
          href="/fit-scanner"
          className="group relative flex min-h-[460px] flex-col items-center justify-center gap-7 overflow-hidden px-6 py-20 text-center sm:px-12"
          style={{ backgroundColor: "var(--fs-bg)", fontFamily: "var(--font-archivo), sans-serif" }}
        >
          {/* Perspective floor grid, receding to a horizon */}
          <span
            className="fit-scanner-floor pointer-events-none absolute inset-x-[-30%] bottom-0 h-[58%]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(231,237,237,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(231,237,237,.1) 1px, transparent 1px)",
              backgroundSize: "70px 70px",
              transform: "perspective(760px) rotateX(58deg)",
              transformOrigin: "bottom center",
              maskImage: "linear-gradient(180deg, transparent, #000 62%)",
              WebkitMaskImage: "linear-gradient(180deg, transparent, #000 62%)",
            }}
            aria-hidden="true"
          />

          {/* Slow-orbiting annulus behind the copy */}
          <span
            className="fit-scanner-orbit pointer-events-none absolute left-1/2 top-[46%] -ml-[280px] -mt-[280px] size-[560px] rounded-full"
            style={{
              background: "conic-gradient(from 90deg, rgba(215,224,224,.1), transparent 20%)",
              maskImage: "radial-gradient(closest-side, #000 66%, transparent)",
              WebkitMaskImage: "radial-gradient(closest-side, #000 66%, transparent)",
            }}
            aria-hidden="true"
          />

          {/* Static horizon glow line */}
          <span
            className="pointer-events-none absolute inset-x-0 top-[38%] h-px"
            style={{ background: "linear-gradient(90deg, transparent, rgba(215,224,224,.22), transparent)" }}
            aria-hidden="true"
          />

          <p
            className="relative font-mono text-[12px] uppercase tracking-[0.34em]"
            style={{ color: "var(--fs-label)" }}
          >
            Ask anything about me
          </p>

          <h2
            className="relative max-w-[17ch] font-bold"
            style={{
              color: "var(--fs-heading)",
              fontSize: "clamp(34px, 4.6vw, 60px)",
              lineHeight: 1.0,
              letterSpacing: "-0.045em",
            }}
          >
            Paste a job description. See what matches.
          </h2>

          <p className="relative max-w-[46ch] text-base" style={{ color: "var(--fs-body)", lineHeight: 1.72 }}>
            Retrieval scores my skills, experience, and projects against the role — then a language model
            summarises the fit.
          </p>

          <span
            className="relative mt-2 inline-flex w-fit items-center gap-2.5 rounded-full px-7 py-[15px] text-[14.5px] font-semibold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
            style={{ backgroundColor: "var(--fs-highlight)", color: "var(--fs-bg)" }}
          >
            Run the scan
            <span className="font-mono">↗</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
