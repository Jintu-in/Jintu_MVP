import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  // A service worker in development caches the very files you are editing and
  // then serves them back after you change them. The confusion it causes is
  // worse than the fidelity it buys.
  disable: process.env.NODE_ENV === "development",
  // No `exclude` here on purpose. It was tried, and the emitted sw.js was
  // byte-identical: @serwist/next precaches only the offline fallback and
  // leaves everything else to runtime caching. Keeping an option that changes
  // nothing would imply private routes are kept out of the cache by config,
  // when the fetch handler in src/sw.ts is what actually does it.
});

const nextConfig: NextConfig = {
  // Design update 2 retired these routes in favour of /settings (Decision 3,
  // design/jintu-design/CURRENT-STATE.md §5) — permanent redirects, per
  // HANDOFF.md's own rule ("if a route really must change, add a 301").
  async redirects() {
    return [
      { source: "/account", destination: "/settings", permanent: true },
      { source: "/profile/consents", destination: "/settings/consents", permanent: true },
      { source: "/profile/delete", destination: "/settings/delete", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          // Google's hosts are its published list for Tag Manager with
          // Analytics and no ads features. A Tag Manager tag from any other
          // vendor stays blocked until its host is added here.
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://eu-assets.i.posthog.com https://checkout.razorpay.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com https://www.googletagmanager.com https://*.google-analytics.com; font-src 'self' data:; frame-src https://www.youtube-nocookie.com https://api.razorpay.com https://checkout.razorpay.com; connect-src 'self' https://*.supabase.co https://eu.i.posthog.com https://eu-assets.i.posthog.com https://*.ingest.sentry.io https://*.ingest.de.sentry.io https://*.ingest.us.sentry.io https://vitals.vercel-insights.com https://api.razorpay.com https://lumberjack.razorpay.com https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com; object-src 'none'; base-uri 'self'; form-action 'self' https://api.razorpay.com; frame-ancestors 'none'",
          },
        ],
      },
    ];
  },
  // Workspace packages ship TS source, not build output.
  transpilePackages: ["@jintu/contracts"],
  images: {
    // YouTube thumbnails only. Law 2 — we link and embed, never rehost.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  typedRoutes: true,
};

export default withSerwist(nextConfig);
