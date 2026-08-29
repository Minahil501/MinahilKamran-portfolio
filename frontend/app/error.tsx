"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm text-accent">Error</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">This page hit an unexpected error</h1>
      <p className="mt-3 max-w-sm text-sm text-text-secondary">It&apos;s been logged. Try again, or head back to the homepage.</p>
      <div className="mt-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-[color:var(--color-bg)] hover:bg-accent-hover"
        >
          Try again
        </button>
        <Link href="/" className="text-sm font-medium text-text-secondary hover:text-text-primary">
          Back home
        </Link>
      </div>
    </div>
  );
}
