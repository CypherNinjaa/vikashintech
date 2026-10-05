import type { MetadataRoute } from "next";

import { projects } from "@/data/projects";
import { site } from "@/data/site";

/**
 * The sitemap. Every URL is derived — `site.url` for the origin, `projects` for
 * the case-study routes — so a domain change or a new write-up needs no edit
 * here.
 *
 * Only `caseStudy: true` projects get a URL: the rest have no page at
 * /work/[slug] and listing them would hand Google a set of 404s.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // One timestamp for the whole document, so entries can't disagree about when
  // the build happened.
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: site.url,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${site.url}/work`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${site.url}/writing`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${site.url}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${site.url}/resume`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const caseStudyRoutes: MetadataRoute.Sitemap = projects
    .filter((project) => project.caseStudy)
    .map((project) => ({
      url: `${site.url}/work/${project.slug}`,
      lastModified,
      // Case studies are written once and corrected rarely.
      changeFrequency: "yearly",
      priority: 0.6,
    }));

  return [...staticRoutes, ...caseStudyRoutes];
}
