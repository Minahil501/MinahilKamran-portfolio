"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavMenu } from "@/components/public/NavMenu";

// Site-wide top nav for every page EXCEPT the homepage — the homepage's
// hero carries its own top-left wordmark / top-right links directly
// (see Hero.tsx), so this bar would be a redundant duplicate there.
export function TopLinkBarNav({ resumeUrl }: { resumeUrl: string | null }) {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <header className="hero-bg-base sticky top-0 z-50">
      <div className="container-content flex items-center justify-between gap-6 py-5">
        <NavMenu resumeUrl={resumeUrl} />

        <Link
          href="/"
          aria-label="Home"
          className="shrink-0 font-display text-lg font-bold tracking-tight text-text-primary transition-colors hover:text-accent focus-ring"
        >
          minahil<span className="text-accent">.</span>
        </Link>
      </div>
    </header>
  );
}
