import type { MetadataRoute } from "next";

import { site } from "@/data/site";

export const dynamic = "force-static";

/**
 * Single-page site — one URL. The sections are anchors, which do not belong in
 * a sitemap (crawlers index the page, not its fragments).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
