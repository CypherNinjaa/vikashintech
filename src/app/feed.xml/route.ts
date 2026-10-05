import { posts } from "@/data/posts";
import { site } from "@/data/site";

/**
 * RSS 2.0 feed at /feed.xml.
 *
 * Built from `data/posts.ts`, not from the MDX bodies: the feed carries each
 * post's summary and links back to the site rather than syndicating the full
 * text, so nothing here has to render MDX outside React.
 *
 * `force-static` because the input is a module-level array — the feed can be
 * prerendered at build time and served from the CDN. Route handlers are dynamic
 * by default in this version, so without this the feed would be recomputed per
 * request for no benefit. (Cache Components are off in this project, so this
 * export is still the right lever.)
 */
export const dynamic = "force-static";

/**
 * The three characters that are markup in XML character data. `&` must be
 * replaced first, or it would re-escape the ampersands introduced by the later
 * replacements. Quotes are not escaped because nothing below is interpolated
 * into an attribute value — only into element text.
 */
function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function GET() {
  const feedUrl = `${site.url}/feed.xml`;
  const channelTitle = `${site.name} — Writing`;
  const channelDescription =
    "Engineering notes on permission models, schema tradeoffs and the decisions behind the systems in the work index.";

  const items = posts
    .map((post) => {
      const url = `${site.url}/writing/${post.slug}`;

      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        // The permalink is the canonical URL, so the guid can be it.
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        // RFC 822, which is what RSS 2.0 requires. The dates are date-only, so
        // they are read as UTC midnight rather than the build machine's zone.
        `      <pubDate>${new Date(
          `${post.publishedAt}T00:00:00Z`,
        ).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(post.summary)}</description>`,
        ...post.tags.map(
          (tag) => `      <category>${escapeXml(tag)}</category>`,
        ),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(channelTitle)}</title>
    <link>${escapeXml(`${site.url}/writing`)}</link>
    <description>${escapeXml(channelDescription)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
