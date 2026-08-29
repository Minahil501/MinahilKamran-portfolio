// Runs before `next build`. Every fetch in this app falls back to
// http://localhost:8000/api/v1 (and localhost:3000 for the site URL) when
// NEXT_PUBLIC_API_URL / NEXT_PUBLIC_SITE_URL aren't set — a deliberate
// fail-soft default for local dev. In a production build that same
// fallback is a silent failure mode: the build succeeds, the site looks
// fine, and every data fetch quietly 404s against localhost. Only checked
// for `next build` in production (NODE_ENV is set by Next itself), never
// for `next dev`, so local development is unaffected.
if (process.env.NODE_ENV === "production") {
  const required = ["NEXT_PUBLIC_API_URL", "NEXT_PUBLIC_SITE_URL"];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    console.error(
      `\nBuild aborted: missing required env var(s) for a production build: ${missing.join(", ")}.\n` +
        "Set these in your hosting platform's project settings before building/deploying " +
        "(see docs/DEPLOYMENT.md#required-environment-variables).\n"
    );
    process.exit(1);
  }
}
