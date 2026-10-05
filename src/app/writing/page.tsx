import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Container, Em, Label, Rule, TagList } from "@/components/primitives";
import { formatPostDate, posts } from "@/data/posts";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Engineering notes from the systems in the work index — permission models, schema tradeoffs and the decisions that only look obvious afterwards.",
  alternates: { canonical: "/writing" },
  /*
    Metadata merges *shallowly* in Next 16 — a nested key declared here replaces
    the root layout's whole object rather than merging into it. So `type`,
    `siteName` and `locale` are repeated: omitting them would silently drop them
    from this page's OG card.
  */
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${site.url}/writing`,
    siteName: site.name,
    title: `Writing — ${site.name}`,
    description:
      "Engineering notes on permission models, schema tradeoffs and the decisions behind the systems in the work index.",
  },
};

/**
 * Years in descending order, derived from the posts themselves. Slicing the ISO
 * string beats `getFullYear()` here: no Date object, so no chance of a post
 * dated 1 January sliding into the previous year in a negative-offset timezone.
 */
const years = [...new Set(posts.map((post) => post.publishedAt.slice(0, 4)))].sort(
  (a, b) => b.localeCompare(a),
);

export default function WritingPage() {
  return (
    <>
      {/* ── HEADER ─────────────────────────────────────────────────────────
          Text in columns 1–9, with 10–12 left empty on purpose — the same
          asymmetry as the home hero and the work index. */}
      <section className="pt-20 pb-14 sm:pt-28 sm:pb-16">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <Label className="animate-rise">Notes</Label>

              {/* One word in the serif italic. Never two. */}
              <h1
                className="mt-6 text-display-l text-balance text-ink animate-rise"
                style={{ animationDelay: "80ms" }}
              >
                Decisions from the systems in the work index, written down before
                they start to look <Em>obvious</Em>.
              </h1>

              <p
                className="mt-8 max-w-xl text-lede text-ink-muted animate-rise"
                style={{ animationDelay: "160ms" }}
              >
                Mostly data modelling and permission: the parts that were hard
                to get right and are easy to describe badly.
              </p>

              <p
                className="mt-6 animate-rise"
                style={{ animationDelay: "240ms" }}
              >
                <a
                  href="/feed.xml"
                  className="group inline-flex items-center gap-1.5 font-mono text-tag uppercase text-ink-faint transition-colors hover:text-ink"
                >
                  <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                    RSS
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <Rule />
      </Container>

      {/* ── INDEX ──────────────────────────────────────────────────────────
          Grouped by year, newest first. A table of contents, not a card grid:
          hairlines and space do all the separating. */}
      <section className="pt-10 pb-(--spacing-section) sm:pt-12">
        <Container>
          {posts.length > 0 ? (
            years.map((year) => (
              <div key={year} className="mt-12 first:mt-0">
                {/* The year reads as a folio marker, so mono rather than the
                    serif an `h2` would otherwise take. */}
                <Label as="h2" className="text-ink-faint">
                  {year}
                </Label>

                <ul className="mt-4 border-t border-rule">
                  {posts
                    .filter((post) => post.publishedAt.startsWith(year))
                    .map((post) => (
                      <li key={post.slug} className="group border-b border-rule">
                        <Link
                          href={`/writing/${post.slug}`}
                          className="block py-7 transition-colors duration-200 hover:bg-paper-sunk sm:py-8"
                        >
                          <div className="px-1">
                            <h3 className="text-display-m text-pretty text-ink">
                              {/* Underline draws in from the left on hover. */}
                              <span className="relative">
                                {post.title}
                                <span
                                  aria-hidden
                                  className="absolute -bottom-0.5 left-0 h-px w-0 bg-accent transition-[width] duration-300 ease-out group-hover:w-full"
                                />
                              </span>
                            </h3>

                            <p className="mt-3 max-w-(--container-prose) text-sm leading-relaxed text-ink-muted">
                              {post.summary}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-tag uppercase text-ink-faint">
                              <time dateTime={post.publishedAt}>
                                {formatPostDate(post.publishedAt)}
                              </time>
                              <span aria-hidden className="text-rule-strong">
                                ·
                              </span>
                              <span>{post.readingMinutes} min read</span>
                              <span aria-hidden className="text-rule-strong">
                                ·
                              </span>
                              <TagList items={post.tags} />
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))
          ) : (
            <div className="border-t border-rule pt-10">
              <p className="max-w-(--container-prose) text-sm leading-relaxed text-ink-muted">
                Nothing published yet. Notes go up when a decision has actually
                been tested by something shipping — which means this page moves
                slowly on purpose.
              </p>

              <Link
                href="/work"
                className="group mt-8 inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
              >
                <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                  Read the case studies instead
                </span>
                <ArrowUpRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
