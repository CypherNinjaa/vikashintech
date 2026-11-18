import type { MetadataRoute } from "next";

import { site } from "@/data/site";

export const dynamic = "force-static";

/**
 * robots.txt. Nothing on this site is private, so every crawler gets
 * everything — the only real job here is pointing them at the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
