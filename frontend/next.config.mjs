/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Only takes effect over HTTPS — harmless to send in local dev.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // No route here is meant to be framed by another site.
          { key: "X-Frame-Options", value: "DENY" },
          // Nothing on this site needs camera/mic/location access.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // A real Content-Security-Policy is deliberately not set here —
          // this codebase relies heavily on React inline `style={{...}}`
          // throughout the public components, which a CSP without
          // 'unsafe-inline' style-src would break sitewide. Revisit if/when
          // those are migrated to CSS classes.
        ],
      },
    ];
  },
};

export default nextConfig;
