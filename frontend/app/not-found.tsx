import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm text-text-secondary">The page you&apos;re looking for doesn&apos;t exist or may have been moved.</p>
      <Link href="/" className="mt-6 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-[color:var(--color-bg)] hover:bg-accent-hover">
        Back home
      </Link>
    </div>
  );
}
