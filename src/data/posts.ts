/**
 * Source of truth for the writing index, the post pages and the RSS feed.
 *
 * Same split as `data/projects.ts` + `content/work/*.mdx`: metadata lives here
 * in TypeScript, only the narrative body lives in MDX. That is not a style
 * preference — @next/mdx does not parse frontmatter, and the remark plugins
 * that would add it need non-serializable options, which Turbopack silently
 * drops. Keeping metadata in a module means it is typed, greppable, and
 * available to `/feed.xml` without reading a single file from disk.
 */

export type Post = {
  slug: string;
  /** Sentence case. Used as the page title, the OG title and the RSS item title. */
  title: string;
  /** One sentence. Doubles as the meta description and the RSS description. */
  summary: string;
  /** ISO 8601 date (YYYY-MM-DD). Sorted on, and grouped by year, as a string. */
  publishedAt: string;
  /** Lowercase. Rendered uppercase by `<TagList>`. */
  tags: readonly string[];
  /** Written by hand, not computed — a post with six code blocks reads slower. */
  readingMinutes: number;
};

/**
 * Authoring order. Never read directly: `posts` below is the sorted export, so
 * a new entry can be appended here without minding its position.
 */
const entries: readonly Post[] = [
  {
    slug: "modelling-permission-as-a-graph",
    title: "Modelling permission as a graph, not a role",
    summary:
      "A role check tells you someone is faculty, not whose logbook they may sign, so the permission model behind the AIIMS residency logbook became a traversal from viewer to record through batch, rotation posting and explicit assignment.",
    publishedAt: "2026-09-18",
    tags: ["architecture", "postgres", "auth"],
    readingMinutes: 7,
  },
  {
    slug: "what-45-models-taught-me",
    title: "What 45 Prisma models taught me about schema design",
    summary:
      "Forty-five explicit models instead of one log table with a JSON payload: what the database could enforce once the difference was in the schema, and what that cost in migrations and repeated shape.",
    publishedAt: "2026-08-27",
    tags: ["prisma", "postgres", "schema"],
    readingMinutes: 9,
  },
];

/**
 * Newest first. ISO dates sort correctly as plain strings, so this needs no
 * Date construction — which also keeps the ordering free of timezone drift
 * between the build machine and the reader.
 */
export const posts: readonly Post[] = [...entries].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
);

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * "2026-09-18" → "18 Sep 2026"
 *
 * Deliberately not `Intl.DateTimeFormat`. Two reasons, both of which showed up
 * in the rendered output:
 *
 *   1. Locale and timezone defaults differ between the build machine and the
 *      browser, and a date the server renders must match the one React
 *      hydrates or it is a mismatch warning in production. No Date object is
 *      constructed here, so there is nothing to drift.
 *   2. `en-GB` abbreviates September as "Sept" and August as "Aug", which in a
 *      mono meta line reads as a bug. These are fixed-width by construction.
 */
export function formatPostDate(publishedAt: string) {
  const [year, month, day] = publishedAt.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}
