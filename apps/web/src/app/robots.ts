import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteUrl().origin;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/auth/",
          "/settings/",
          "/profile/",
          "/today",
          "/review",
          "/join",
          "/onboarding/",
          "/admin/",
          "/learn/rebuilding",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
