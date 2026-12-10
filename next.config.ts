import type { NextConfig } from "next";

/**
 * Security headers applied to every response.
 * - frame-ancestors / X-Frame-Options: stop other sites embedding ThinkTask (clickjacking).
 * - nosniff: browsers must respect declared content types.
 * - Referrer-Policy: do not leak full URLs (which may contain list IDs) to other sites.
 * - HSTS: browsers must only use HTTPS for this domain (only meaningful in production).
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Cache Components (Next.js 16 default template). Private user data is never cached on
  // the server: it is read per request inside <Suspense> boundaries.
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
