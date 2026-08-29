"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { api, ApiError } from "@/lib/api-client";

// Ported from the "JD Match" page of the Ask My Profile design canvas
// (claude.ai/design) — real pgvector search + real Groq generation via
// POST /api/v1/resume-tailor replace the canvas's placeholder CORPUS array
// and window.claude.complete().
interface MatchedProject {
  name: string;
  slug: string;
  tagline: string;
  technologies: string[];
  why_matched: string;
  score: number;
  image: string | null;
}
interface MatchedEntry {
  name: string;
  note: string;
  score: number;
}
interface ResumeTailorResponse {
  summary: string;
  matched_projects: MatchedProject[];
  matched_skills: MatchedEntry[];
  matched_experience: MatchedEntry[];
  matched_certifications: MatchedEntry[];
  cover_letter: string;
}

const STEPS = ["Parsing the description", "Scoring profile entries", "Ranking by relevance", "Writing the summary"];

const HOW_IT_WORKS = [
  {
    label: "Embed",
    text: "The job description is turned into a vector with the same embedding model used to index my real projects, skills, and experience.",
  },
  {
    label: "Search",
    text: "A cosine-similarity search runs against that index — genuine retrieval, not keyword matching against a hand-picked list.",
  },
  {
    label: "Rank",
    text: "Every match gets a real similarity score. No fabricated percentages, no hidden weighting.",
  },
  {
    label: "Generate",
    text: "A language model writes the summary and a tailored cover letter, grounded only in what was actually retrieved.",
  },
] as const;
const MIN_LENGTH = 30; // matches the backend's ResumeTailorRequest.job_description min_length
const SAMPLE_JD =
  "Machine Learning Engineer — we're building retrieval-augmented systems over a large internal knowledge base. " +
  "You'll own the RAG pipeline end to end: embeddings, vector search, reranking, and evaluation. Strong Python " +
  "required, plus experience deploying models on AWS and monitoring them in production. Familiarity with " +
  "LangChain, FastAPI, and PyTorch preferred. You'll work closely with data analysts to surface insights.";

const IDLE_CORNERS = [
  { top: 0, left: 0, borderWidth: "1.5px 0 0 1.5px" },
  { top: 0, right: 0, borderWidth: "1.5px 1.5px 0 0" },
  { bottom: 0, left: 0, borderWidth: "0 0 1.5px 1.5px" },
  { bottom: 0, right: 0, borderWidth: "0 1.5px 1.5px 0" },
] as const;

type Phase = "idle" | "busy" | "result";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function FitScannerClient({
  contactEmail,
  resumeViewUrl,
}: {
  contactEmail: string | null;
  resumeViewUrl: string | null;
}) {
  const reducedMotion = useReducedMotion();
  const [jd, setJd] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState<ResumeTailorResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCoverLetter, setShowCoverLetter] = useState(false);
  const [printPending, setPrintPending] = useState(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!printPending || !showCoverLetter) return;
    const id = requestAnimationFrame(() => {
      window.print();
      setPrintPending(false);
    });
    return () => cancelAnimationFrame(id);
  }, [printPending, showCoverLetter]);

  function downloadCoverLetter() {
    setShowCoverLetter(true);
    setPrintPending(true);
  }

  const ready = jd.trim().length >= MIN_LENGTH;
  const busy = phase === "busy";

  async function run(text?: string) {
    const value = (text ?? jd).trim();
    if (value.length < MIN_LENGTH || busy) return;
    const id = ++requestIdRef.current;
    setError(null);
    setPhase("busy");
    setActiveStep(0);
    setResult(null);

    const fetchPromise = api.post<ResumeTailorResponse>("/resume-tailor", { job_description: value });

    if (!reducedMotion) {
      for (let i = 1; i < STEPS.length; i++) {
        await sleep(460);
        if (requestIdRef.current !== id) return;
        setActiveStep(i);
      }
    }

    try {
      const data = await fetchPromise;
      if (requestIdRef.current !== id) return;
      setResult(data);
      setPhase("result");
    } catch (err) {
      if (requestIdRef.current !== id) return;
      setError(err instanceof ApiError ? err.message : "Something went wrong scanning that description.");
      setPhase("idle");
    }
  }

  function handleSample() {
    setJd(SAMPLE_JD);
    run(SAMPLE_JD);
  }

  return (
    <div style={{ backgroundColor: "#000A0C", minHeight: "100vh" }}>
      <div
        className="container-content flex flex-col gap-[clamp(38px,6vh,60px)] px-6 py-[clamp(38px,6vh,70px)] pb-[clamp(60px,9vh,110px)] sm:px-[clamp(24px,5vw,90px)]"
        style={{ fontFamily: "var(--font-archivo), sans-serif" }}
      >
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.24em] transition-colors hover:text-white"
            style={{ color: "#6B7C7D" }}
          >
            ← Back to portfolio
          </Link>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.24em]" style={{ color: "#46585A" }}>
            Fit scanner
          </span>
        </div>

        {/* Hero */}
        <div className="flex max-w-[640px] flex-col gap-[18px]">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.3em]" style={{ color: "#5F7072" }}>
            Job description scan
          </span>
          <h1
            className="text-[clamp(34px,4.6vw,58px)] font-bold"
            style={{ color: "#F2F7F7", lineHeight: 1.0, letterSpacing: "-0.042em" }}
          >
            Paste a role. See what matches.
          </h1>
          <p className="max-w-[46ch] text-base" style={{ color: "#8B9C9C", lineHeight: 1.75 }}>
            A retrieval pass scores my skills, experience, and projects against the description, then a language
            model summarises the fit.
          </p>
        </div>

        <div
          className="grid items-start gap-[clamp(34px,5vw,68px)]"
          style={{
            // While idle/busy, input sits beside a same-size panel — a
            // two-column split makes sense. Once a result exists, both
            // collapse to their own full-width row instead, so the score,
            // matches, and cover letter get the whole container instead of
            // being squeezed into half of it.
            gridTemplateColumns: phase === "result" ? "1fr" : "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
          }}
        >
          {/* Input */}
          <div className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em]" style={{ color: "#4F6062" }}>
                Job description
              </span>
              <span className="font-mono text-[10px]" style={{ color: "#3F4F52" }}>
                {jd.length} chars
              </span>
            </div>
            <textarea
              rows={10}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here — responsibilities, requirements, stack."
              disabled={busy}
              className="rounded-xl border p-5 text-[15px] outline-none transition-colors focus:border-[rgba(215,224,224,.5)] disabled:opacity-60"
              style={{ background: "#060F11", borderColor: "rgba(231,237,237,.14)", color: "#DFE7E7", lineHeight: 1.7, resize: "vertical" }}
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => run()}
                disabled={!ready || busy}
                className="inline-flex items-center justify-center gap-2.5 rounded-full px-[26px] py-[14px] text-sm font-semibold transition-colors duration-300"
                style={{
                  backgroundColor: !ready || busy ? "#223033" : "#D7E0E0",
                  color: !ready || busy ? "#7F9090" : "#000A0C",
                  cursor: !ready || busy ? "default" : "pointer",
                }}
              >
                {busy ? "Scanning" : "Scan for fit"}
              </button>
              <button
                type="button"
                onClick={handleSample}
                disabled={busy}
                className="border-b pb-[3px] font-mono text-[10px] uppercase tracking-[0.22em] transition-colors hover:text-white disabled:opacity-50"
                style={{ borderColor: "rgba(215,224,224,.28)", color: "#6B7C7D" }}
              >
                Try a sample role
              </button>
            </div>
          </div>

          {/* Result area */}
          <div className="flex min-h-[380px] flex-col gap-[26px]">
            {phase === "idle" && !result && (
              <div className="flex flex-col gap-7 rounded-2xl border p-7" style={{ borderColor: "rgba(231,237,237,.12)" }}>
                <div className="flex items-center gap-3">
                  <div className="relative size-9 shrink-0">
                    {IDLE_CORNERS.map((corner, i) => (
                      <span
                        key={i}
                        className="pointer-events-none absolute size-[10px]"
                        style={{ ...corner, borderStyle: "solid", borderColor: "#4F6062" }}
                        aria-hidden="true"
                      />
                    ))}
                    <div
                      className="jdm-idle-scan pointer-events-none absolute h-px"
                      style={{ left: "12%", right: "12%", background: "linear-gradient(90deg, transparent, #D7E0E0, transparent)" }}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.24em]" style={{ color: "#4F6062" }}>
                    How it works
                  </span>
                </div>

                <div className="flex flex-col">
                  {HOW_IT_WORKS.map((step, i) => (
                    <div
                      key={step.label}
                      className="flex gap-5 border-t py-5 first:pt-0"
                      style={{ borderColor: i === 0 ? "transparent" : "rgba(231,237,237,.08)" }}
                    >
                      <span className="font-mono text-[11px]" style={{ color: "#3F4F52" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[15px] font-semibold" style={{ color: "#D7E0E0" }}>
                          {step.label}
                        </span>
                        <span className="text-[13.5px]" style={{ color: "#7F9090", lineHeight: 1.65 }}>
                          {step.text}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {busy && (
              <div className="flex flex-col gap-3">
                {STEPS.map((label, i) => {
                  const isPast = i < activeStep;
                  const isActive = i === activeStep;
                  const markColor = isPast ? "#7C8989" : isActive ? "#D7E0E0" : "#33454A";
                  const labelColor = isActive ? "#D7E0E0" : isPast ? "#5F7072" : "#33454A";
                  return (
                    <div
                      key={label}
                      className="flex items-center gap-[11px] font-mono text-[11.5px] transition-colors duration-[400ms]"
                      style={{ color: labelColor }}
                    >
                      <span className="inline-block w-3" style={{ color: markColor }}>
                        {isPast ? "✓" : isActive ? "›" : "·"}
                      </span>
                      {label}
                    </div>
                  );
                })}
                <div className="flex items-center gap-[7px] pt-1.5">
                  {reducedMotion
                    ? null
                    : [0, 160, 320].map((delay) => (
                        <span
                          key={delay}
                          className="bounce-dot rounded-full"
                          style={{ width: 5, height: 5, backgroundColor: "#7C8989", animationDelay: `${delay}ms` }}
                        />
                      ))}
                </div>
              </div>
            )}

            {phase === "result" && result && (
              <div className="flex flex-col gap-8">
                {/* No single blended "fit score" — averaging a project's
                    typically-lower cosine scores against a skill's
                    typically-higher ones into one number flattens out real
                    signal. A per-category donut keeps that breakdown honest. */}
                <div className="flex flex-wrap items-start justify-between gap-8">
                  <div className="flex min-w-[240px] flex-1 flex-col gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.26em]" style={{ color: "#7F9090" }}>
                      Summary
                    </span>
                    <p className="max-w-[56ch] text-[15.5px]" style={{ color: "#C9D4D4", lineHeight: 1.76 }}>
                      {result.summary}
                    </p>
                  </div>
                  <CategoryDonut
                    categories={[
                      { label: "Skills", items: result.matched_skills, color: "#8FB6CE" },
                      { label: "Experience", items: result.matched_experience, color: "#D7E0E0" },
                      { label: "Projects", items: result.matched_projects, color: "#7C8989" },
                      { label: "Certifications", items: result.matched_certifications, color: "#5F7072" },
                    ]}
                  />
                </div>

                {/* One stacked column, scrolled through in order. */}
                <div className="flex flex-col gap-[26px]">
                  {result.matched_skills.length > 0 && (
                    <MatchGroup label="Skills" items={result.matched_skills} delay={0} showNote={false} collapseAfter={6} />
                  )}
                  {result.matched_experience.length > 0 && (
                    <MatchGroup label="Experience" items={result.matched_experience} delay={130} />
                  )}
                  {result.matched_projects.length > 0 && (
                    <MatchGroup
                      label="Projects"
                      items={result.matched_projects.map((p) => ({ name: p.name, note: p.why_matched, score: p.score }))}
                      delay={260}
                    />
                  )}
                  {result.matched_certifications.length > 0 && (
                    <MatchGroup label="Certifications" items={result.matched_certifications} delay={390} />
                  )}
                </div>

                <div
                  className="flex flex-col items-stretch gap-3 border-t pt-[22px] sm:flex-row sm:flex-wrap sm:items-center sm:gap-[18px]"
                  style={{ borderColor: "rgba(231,237,237,.12)" }}
                >
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-[14px] text-sm font-semibold transition-colors duration-300 hover:bg-white"
                      style={{ backgroundColor: "#D7E0E0", color: "#000A0C" }}
                    >
                      Get in touch <span className="font-mono">↗</span>
                    </a>
                  )}
                  {resumeViewUrl && (
                    <a
                      href={resumeViewUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center justify-center gap-2.5 rounded-full border px-6 py-[14px] text-sm font-semibold transition-colors duration-300 hover:border-white hover:text-white"
                      style={{ borderColor: "rgba(215,224,224,.28)", color: "#C9D4D4" }}
                    >
                      Show resume <span className="font-mono">↗</span>
                    </a>
                  )}
                  {result.cover_letter && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowCoverLetter((v) => !v)}
                        className="inline-flex items-center justify-center gap-2.5 rounded-full border px-6 py-[14px] text-sm font-semibold transition-colors duration-300 hover:border-white hover:text-white"
                        style={{ borderColor: "rgba(215,224,224,.28)", color: "#C9D4D4" }}
                      >
                        {showCoverLetter ? "Hide cover letter" : "Show cover letter"}
                      </button>
                      <button
                        type="button"
                        onClick={downloadCoverLetter}
                        className="inline-flex items-center justify-center gap-2.5 rounded-full border px-6 py-[14px] text-sm font-semibold transition-colors duration-300 hover:border-white hover:text-white"
                        style={{ borderColor: "rgba(215,224,224,.28)", color: "#C9D4D4" }}
                      >
                        Download cover letter <span className="font-mono">↓</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {phase === "result" && result && result.cover_letter && showCoverLetter && (
          <CoverLetterPreview letter={result.cover_letter} />
        )}
      </div>
    </div>
  );
}

// Each slice's angular size is that category's own average real score
// (skipped entirely if a category had no matches) — a relative breakdown of
// where the strongest signal actually came from, not a fabricated blend.
function CategoryDonut({ categories }: { categories: { label: string; items: { score: number }[]; color: string }[] }) {
  const averages = categories
    .filter((c) => c.items.length > 0)
    .map((c) => ({ ...c, avg: c.items.reduce((sum, i) => sum + i.score, 0) / c.items.length }));
  const total = averages.reduce((sum, c) => sum + c.avg, 0);
  if (total === 0) return null;

  const size = 120;
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = averages.map((c) => {
    const fraction = c.avg / total;
    const dash = fraction * circumference;
    const offset = -cumulative * circumference;
    cumulative += fraction;
    return { ...c, dash, offset };
  });

  return (
    <div className="flex shrink-0 items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(231,237,237,.08)" strokeWidth={strokeWidth} />
        {segments.map((s) => (
          <circle
            key={s.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={s.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${s.dash} ${circumference - s.dash}`}
            strokeDashoffset={s.offset}
            strokeLinecap="butt"
          />
        ))}
      </svg>
      <div className="flex flex-col gap-2">
        {averages.map((c) => (
          <div key={c.label} className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} aria-hidden="true" />
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em]" style={{ color: "#8B9C9C" }}>
              {c.label}
            </span>
            <span className="font-mono text-[10.5px]" style={{ color: "#4F6062" }}>
              {Math.round(c.avg)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MatchGroup({
  label,
  items,
  delay,
  showNote = true,
  collapseAfter,
}: {
  label: string;
  items: MatchedEntry[];
  delay: number;
  showNote?: boolean;
  collapseAfter?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = collapseAfter !== undefined && items.length > collapseAfter;
  const visible = hasMore && !expanded ? items.slice(0, collapseAfter) : items;

  return (
    <div className="jdm-rise-in flex flex-col" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex items-baseline justify-between gap-3.5 border-b pb-3" style={{ borderColor: "rgba(231,237,237,.12)" }}>
        <span className="font-mono text-[10px] uppercase tracking-[0.26em]" style={{ color: "#7F9090" }}>
          {label}
        </span>
        <span className="font-mono text-[10px]" style={{ color: "#3F4F52" }}>
          {String(items.length).padStart(2, "0")}
        </span>
      </div>
      <div className="flex flex-col">
        {visible.map((item, i) => (
          <div
            key={item.name}
            className="flex flex-wrap items-center justify-between gap-4 border-b py-4"
            style={{ borderColor: "rgba(231,237,237,.08)" }}
          >
            <div className="flex flex-col gap-1">
              <span className="text-[15.5px]" style={{ color: "#E4EBEB" }}>
                {item.name}
              </span>
              {showNote && (
                <span className="text-[13.5px]" style={{ color: "#7F9090", lineHeight: 1.6 }}>
                  {item.note}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="block h-[2px] w-[62px]" style={{ backgroundColor: "rgba(231,237,237,.1)" }}>
                <span
                  className="jdm-grow-bar block h-full"
                  style={{ width: `${item.score}%`, backgroundColor: "#8B9C9C", animationDelay: `${delay + i * 80}ms` }}
                />
              </span>
              <span className="min-w-[30px] text-right font-mono text-[10.5px]" style={{ color: "#6B7C7D" }}>
                {item.score}%
              </span>
            </div>
          </div>
        ))}
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 self-start font-mono text-[10px] uppercase tracking-[0.22em] transition-colors hover:text-white"
          style={{ color: "#6B7C7D" }}
        >
          {expanded ? "Show less" : `Show ${items.length - collapseAfter!} more`}
        </button>
      )}
    </div>
  );
}

function CoverLetterPreview({ letter }: { letter: string }) {
  return (
    <div className="flex flex-col gap-5">
      <span className="font-mono text-[10px] uppercase tracking-[0.26em]" style={{ color: "#7F9090" }}>
        Tailored cover letter
      </span>

      {/* A4-proportioned printable letter — see the @media print rules in
          globals.css, which hide everything else on the page so the
          browser's print-to-PDF produces just this. */}
      <div
        className="cover-letter-printable mx-auto w-full"
        style={{
          maxWidth: "720px",
          // A4's proportions (210:297) as a floor, not a cap — a longer
          // letter grows past one page height instead of being clipped or
          // forced to scroll inside a fixed box.
          minHeight: "calc(720px * 297 / 210)",
          backgroundColor: "#FFFFFF",
          color: "#1A1A1A",
          padding: "clamp(28px, 6%, 64px)",
          boxShadow: "0 30px 60px -30px rgba(0,0,0,.6)",
          fontFamily: "Georgia, 'Times New Roman', serif",
          fontSize: "13.5px",
          lineHeight: 1.7,
          whiteSpace: "pre-wrap",
        }}
      >
        {letter}
      </div>
    </div>
  );
}
