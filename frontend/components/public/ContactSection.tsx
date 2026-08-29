"use client";

import { useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { api, ApiError } from "@/lib/api-client";
import type { SocialLink } from "@/types/content";

const EASE = [0.16, 1, 0.3, 1] as const;

// Scoped, self-contained palette for this section only — mirrors the pattern
// used by FeaturedProjects (FW_VARS) and MyJourney (MJ_VARS).
const CT_VARS: CSSProperties = {
  ["--ct-bg" as string]: "#000A0C",
  ["--ct-heading" as string]: "#F2F7F7",
  ["--ct-body" as string]: "#8B9C9C",
  ["--ct-label" as string]: "#4F6062",
  ["--ct-placeholder" as string]: "#5F7072",
  ["--ct-hairline" as string]: "rgba(231,237,237,.14)",
  ["--ct-field-border" as string]: "rgba(231,237,237,.16)",
  ["--ct-field-border-focus" as string]: "rgba(215,224,224,.55)",
  ["--ct-highlight" as string]: "#D7E0E0",
};

export function ContactSection({ socialLinks }: { socialLinks: SocialLink[] }) {
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const emailLink = socialLinks.find((l) => l.platform === "email");
  const emailAddress = emailLink?.url.replace(/^mailto:/, "");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      subject: String(form.get("subject") || "") || undefined,
      message: String(form.get("message") || ""),
      website: String(form.get("website") || ""), // honeypot — stays empty for real users
    };

    try {
      await api.post("/contact", payload);
      setStatus("success");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <section id="contact" style={{ ...CT_VARS, background: "linear-gradient(to bottom, var(--ct-bg), var(--color-bg-elevated))" }}>
      <div
        className="container-content grid grid-cols-1 gap-x-[72px] gap-y-16 min-[860px]:grid-cols-2"
        style={{ paddingTop: 68, paddingBottom: 68, fontFamily: "var(--font-archivo), sans-serif" }}
      >
        {/* Left column */}
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.62, ease: EASE }}
          className="flex flex-col gap-6"
        >
          <div className="flex items-center gap-2.5">
            <motion.span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: "var(--ct-body)" }}
              animate={reducedMotion ? {} : { opacity: [1, 0.25, 1] }}
              transition={reducedMotion ? {} : { duration: 2.4, ease: "easeInOut", repeat: Infinity }}
            />
            <p className="font-mono text-xs uppercase tracking-[0.28em]" style={{ color: "var(--ct-body)" }}>
              Contact
            </p>
          </div>

          <h2
            className="max-w-[380px] text-[52px] font-bold"
            style={{ color: "var(--ct-heading)", lineHeight: 0.99, letterSpacing: "-0.045em" }}
          >
            Let&apos;s build something together
          </h2>

          <p className="max-w-[300px] text-base" style={{ color: "var(--ct-body)", lineHeight: 1.75 }}>
            Reach out about roles, collaborations, or research — I try to reply within a few days.
          </p>

          <div className="mt-2 flex flex-col gap-5 border-t pt-6" style={{ borderColor: "var(--ct-hairline)" }}>
            {emailAddress && (
              <a
                href={emailLink!.url}
                className="w-fit text-[17px] transition-opacity hover:opacity-80 focus-ring"
                style={{ color: "var(--ct-highlight)" }}
              >
                {emailAddress}
              </a>
            )}
          </div>
        </motion.div>

        {/* Right column — form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.62, delay: reducedMotion ? 0 : 0.12, ease: EASE }}
          className="flex flex-col gap-[26px]"
        >
          <div className="grid grid-cols-1 gap-[26px] min-[860px]:grid-cols-2">
            <Field label="Name">
              <input name="name" required placeholder="Your name" />
            </Field>
            <Field label="Email">
              <input name="email" type="email" required placeholder="you@example.com" />
            </Field>
          </div>

          <Field
            label={
              <>
                Subject <span style={{ opacity: 0.6 }}>optional</span>
              </>
            }
          >
            <input name="subject" placeholder="What's this about?" />
          </Field>

          <Field label="Message">
            <textarea name="message" required rows={4} placeholder="Tell me a bit about it" className="resize-y" />
          </Field>

          {/* Honeypot field — hidden from real users via CSS, bots fill it and get silently dropped server-side */}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            aria-hidden="true"
          />

          <motion.button
            type="submit"
            disabled={status === "submitting"}
            whileHover={status === "submitting" ? undefined : { y: -2, backgroundColor: "#FFFFFF" }}
            transition={{ duration: 0.3, ease: EASE }}
            className="mt-2 inline-flex w-fit items-center gap-2 rounded-full px-7 py-[15px] text-[14.5px] font-semibold disabled:opacity-50"
            style={{ backgroundColor: "var(--ct-highlight)", color: "var(--ct-bg)" }}
          >
            {status === "submitting" ? "Sending..." : "Send message"}
            <span className="font-mono">↗</span>
          </motion.button>

          {status === "success" && (
            <p className="text-sm" style={{ color: "var(--ct-body)" }}>
              Thanks for reaching out — I&apos;ll be in touch soon.
            </p>
          )}
          {status === "error" && (
            <p className="text-sm text-danger">{errorMessage}</p>
          )}
        </motion.form>
      </div>

      <style jsx>{`
        section :global(input),
        section :global(textarea) {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--ct-field-border);
          padding: 10px 0;
          font-size: 16px;
          color: var(--ct-heading);
          font-family: var(--font-archivo), sans-serif;
          transition: border-color 200ms ease;
        }
        section :global(input::placeholder),
        section :global(textarea::placeholder) {
          color: var(--ct-placeholder);
        }
        section :global(input:focus),
        section :global(textarea:focus) {
          outline: none;
          border-bottom-color: var(--ct-field-border-focus);
        }
      `}</style>
    </section>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2.5">
      <span className="font-mono text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--ct-label)" }}>
        {label}
      </span>
      {children}
    </label>
  );
}
