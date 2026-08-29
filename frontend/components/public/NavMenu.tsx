"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/nav-links";

// Shared link list used by both TopLinkBarNav (every page but the homepage)
// and Hero (homepage-only nav) — horizontal row at md+, collapses into a
// hamburger dropdown below that since NAV_LINKS + Resume is ~10 items and
// wraps into a cluttered multi-line block on a phone-width flex-wrap row.
export function NavMenu({ resumeUrl }: { resumeUrl?: string | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative shrink-0">
      <ul className="hidden items-center gap-6 md:flex">
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="whitespace-nowrap font-mono text-[13px] uppercase tracking-[0.15em] text-text-secondary transition-colors hover:text-text-primary focus-ring"
            >
              {link.label}
            </Link>
          </li>
        ))}
        {resumeUrl && (
          <li>
            <a
              href={resumeUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="whitespace-nowrap font-mono text-[13px] uppercase tracking-[0.15em] text-text-secondary transition-colors hover:text-text-primary focus-ring"
            >
              Resume
            </a>
          </li>
        )}
      </ul>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="flex items-center justify-center rounded-md p-2 text-text-secondary transition-colors hover:text-text-primary focus-ring md:hidden"
      >
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default md:hidden"
          />
          {/* `fixed` + viewport-relative inset (not anchored to this
              button's own small width) so the panel lands fully on-screen
              regardless of whether the hamburger sits on the left (
              TopLinkBarNav) or right (Hero) side of its header. */}
          <div className="fixed inset-x-4 top-20 z-50 rounded-xl border border-border bg-bg-elevated p-2 shadow-2xl md:hidden">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 font-mono text-[13px] uppercase tracking-[0.15em] text-text-secondary transition-colors hover:bg-bg hover:text-text-primary focus-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {resumeUrl && (
                <li>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 font-mono text-[13px] uppercase tracking-[0.15em] text-text-secondary transition-colors hover:bg-bg hover:text-text-primary focus-ring"
                  >
                    Resume
                  </a>
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
